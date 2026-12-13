// Envia os lembretes da Vigor por Web Push.
// Chamado a cada 15 min pelo pg_cron (header x-cron-secret) ou pela app para um teste (JWT do utilizador).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info" };

type Sub = { id: number; user_id: string; endpoint: string; p256dh: string; auth: string };
type Msg = { title: string; body: string; url: string; tag: string };

const SLOT_LABEL: Record<string, string> = { pa: "pequeno-almoço", lanche1: "lanche da manhã", almoco: "almoço", lanche2: "lanche", jantar: "jantar", ceia: "ceia" };

function localNow(tz: string) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short" })
      .formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  const wd = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[parts.weekday as string] ?? 1;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, min: Number(parts.hour) * 60 + Number(parts.minute), wd };
}
const toMin = (t: string) => { const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };
const due = (t: string, now: number) => { const m = toMin(t); return m <= now && m > now - 20; };

async function secrets() {
  const { data } = await db.from("app_secrets").select("name,value");
  return Object.fromEntries((data ?? []).map((r) => [r.name, r.value])) as Record<string, string>;
}

async function push(subs: Sub[], msg: Msg) {
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 3600, urgency: "normal" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from("push_subscriptions").delete().eq("id", s.id);
      else console.error("push falhou", code, String(e));
    }
  }
  return sent;
}

async function once(userId: string, key: string, date: string) {
  const { error } = await db.from("reminder_log").insert({ user_id: userId, key, date });
  return !error; // conflito = já enviado hoje
}

async function runFor(userId: string, subs: Sub[]) {
  const { data: r } = await db.from("reminders").select("*").eq("user_id", userId).maybeSingle();
  if (!r) return 0;
  const { data: p } = await db.from("profiles").select("training_days,water_goal_ml").eq("user_id", userId).maybeSingle();
  const now = localNow(r.tz || "Europe/Lisbon");
  const out: [string, Msg][] = [];

  if (r.meals_on) {
    for (const [slot, t] of Object.entries((r.meals ?? {}) as Record<string, string | null>)) {
      if (!t || !due(t, now.min)) continue;
      const { count } = await db.from("food_logs").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("date", now.date).eq("meal", slot);
      if (count) continue;
      out.push([`meal:${slot}`, { title: `Hora do ${SLOT_LABEL[slot] ?? "comer"}`, body: "Vê as quantidades no plano e regista quando comeres.", url: "/alimentacao", tag: `meal-${slot}` }]);
    }
  }
  if (r.water_on && r.water_every_h > 0) {
    for (let m = toMin(r.water_from); m <= toMin(r.water_to); m += r.water_every_h * 60) {
      const t = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      if (!due(t, now.min)) continue;
      const { data: st } = await db.from("daily_stats").select("water_ml").eq("user_id", userId).eq("date", now.date).maybeSingle();
      const ml = st?.water_ml ?? 0;
      const goal = p?.water_goal_ml ?? 2500;
      if (ml >= goal) continue;
      out.push([`water:${t}`, { title: "Bebe um copo de água", body: `Vais em ${(ml / 1000).toFixed(2).replace(".", ",")} de ${(goal / 1000).toFixed(1).replace(".", ",")} L hoje.`, url: "/habitos", tag: "water" }]);
    }
  }
  if (r.weigh_on && due(r.weigh_at, now.min)) {
    const { count } = await db.from("weights").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("date", now.date);
    if (!count) out.push(["weigh", { title: "Pesagem da manhã", body: "Pesa-te em jejum, depois da casa de banho, e regista.", url: "/progresso", tag: "weigh" }]);
  }
  if (r.workout_on && due(r.workout_at, now.min) && (p?.training_days ?? []).includes(now.wd)) {
    const { count } = await db.from("workout_sessions").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("date", now.date);
    if (!count) out.push(["workout", { title: "Treino de hoje", body: "Está na hora. O plano já tem os pesos sugeridos.", url: "/treino/sessao", tag: "workout" }]);
  }

  let sent = 0;
  for (const [key, msg] of out) if (await once(userId, key, now.date)) sent += await push(subs, msg);
  return sent;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const s = await secrets();
  webpush.setVapidDetails("mailto:vigor@example.com", s.vapid_public, s.vapid_private);

  // Teste pedido pela app: notificação imediata para o utilizador autenticado
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  if (req.headers.get("x-cron-secret") !== s.cron_secret) {
    const { data: u } = token ? await db.auth.getUser(token) : { data: { user: null } };
    if (!u?.user) return new Response(JSON.stringify({ error: "não autorizado" }), { status: 401, headers: cors });
    const { data: subs } = await db.from("push_subscriptions").select("*").eq("user_id", u.user.id);
    const sent = await push((subs ?? []) as Sub[], { title: "Vigor", body: "As notificações estão a funcionar.", url: "/lembretes", tag: "test" });
    return new Response(JSON.stringify({ sent }), { headers: { ...cors, "Content-Type": "application/json" } });
  }

  const { data: subs } = await db.from("push_subscriptions").select("*");
  const byUser = new Map<string, Sub[]>();
  for (const x of (subs ?? []) as Sub[]) byUser.set(x.user_id, [...(byUser.get(x.user_id) ?? []), x]);
  let sent = 0;
  for (const [uid, list] of byUser) sent += await runFor(uid, list);
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
