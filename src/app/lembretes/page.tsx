"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button, Card, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { SLOTS } from "@/lib/meals";
import { currentSubscription, disablePush, enablePush, pushSupport, sendTest } from "@/lib/push";

type R = {
  tz: string; meals: Record<string, string | null>; meals_on: boolean;
  water_on: boolean; water_every_h: number; water_from: string; water_to: string;
  weigh_on: boolean; weigh_at: string; workout_on: boolean; workout_at: string;
};
const DEFAULTS: R = {
  tz: "Europe/Lisbon", meals: { pa: "08:00", almoco: "13:00", lanche2: "16:30", jantar: "20:00" }, meals_on: true,
  water_on: true, water_every_h: 2, water_from: "09:00", water_to: "21:00", weigh_on: true, weigh_at: "07:30", workout_on: true, workout_at: "18:30",
};

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-8 w-[52px] shrink-0 rounded-full transition ${on ? "bg-green" : "bg-line"}`}>
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-[24px]" : "left-1"}`} />
    </button>
  );
}
const timeCls = "h-10 rounded-xl border border-line bg-white px-2 text-sm font-semibold disabled:opacity-40";

export default function Lembretes() {
  const [r, setR] = useState<R | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [env, setEnv] = useState({ supported: false, standalone: false, ios: false });
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.from("reminders").select("*").maybeSingle();
    setR(data ? (data as R) : DEFAULTS);
    setSubscribed(!!(await currentSubscription()));
    setEnv(pushSupport());
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  async function update(patch: Partial<R>) {
    const next = { ...(r ?? DEFAULTS), ...patch, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Lisbon" };
    setR(next);
    await supabase.from("reminders").upsert({ ...next, updated_at: new Date().toISOString() });
  }
  async function enable() {
    setBusy(true); setMsg(null);
    try {
      await enablePush();
      await update({});
      setSubscribed(true);
      setMsg("Notificações ativadas neste telemóvel.");
    } catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }
  async function test() {
    setBusy(true); setMsg(null);
    try { const n = await sendTest(); setMsg(n ? "Enviada. Deve aparecer daqui a uns segundos." : "Não há nenhum aparelho ativo. Ativa as notificações primeiro."); }
    catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  }

  if (!r) return null;
  const needsInstall = env.ios && !env.standalone;
  return (
    <Screen title="Lembretes" back>
      {needsInstall ? (
        <Card className="!bg-orange-soft !border-orange-soft">
          <div className="font-semibold text-orange">Primeiro, instala a app no ecrã principal</div>
          <ol className="mt-2 list-decimal pl-5 text-sm leading-relaxed">
            <li>No Safari, carrega no botão Partilhar (o quadrado com a seta).</li>
            <li>Escolhe <b>Adicionar ao ecrã principal</b>.</li>
            <li>Abre a Vigor a partir do ícone e volta a este ecrã.</li>
          </ol>
          <p className="mt-2 text-xs text-muted">No iPhone, as notificações só funcionam com a app instalada assim (iOS 16.4 ou mais recente).</p>
        </Card>
      ) : !env.supported ? (
        <Card><p className="text-sm text-muted">Este browser não suporta notificações.</p></Card>
      ) : (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${subscribed ? "bg-green-soft" : "bg-bg"}`}><Icon name="bolt" color={subscribed ? "#1E6B4A" : "#58635C"} /></div>
            <div className="flex-1"><div className="font-semibold">{subscribed ? "Notificações ativas" : "Notificações desligadas"}</div><div className="text-[13px] text-muted">neste telemóvel</div></div>
          </div>
          {subscribed ? (
            <div className="flex gap-2">
              <Button variant="soft" className="flex-1" onClick={test} disabled={busy}>Enviar teste</Button>
              <Button variant="ghost" onClick={async () => { await disablePush(); setSubscribed(false); }}>Desligar</Button>
            </div>
          ) : (
            <Button onClick={enable} disabled={busy}>Ativar notificações</Button>
          )}
          {msg && <p role="status" className="text-sm text-green">{msg}</p>}
        </Card>
      )}

      <Card>
        <div className="flex items-center gap-3"><div className="flex-1"><div className="font-semibold">Refeições</div><div className="text-[13px] text-muted">Só avisa se ainda não registaste essa refeição</div></div><Toggle label="Lembretes de refeições" on={r.meals_on} onChange={(v) => update({ meals_on: v })} /></div>
        <ul className="mt-2">
          {SLOTS.map((s) => {
            const t = r.meals[s.id] ?? null;
            return (
              <li key={s.id} className="flex min-h-[52px] items-center gap-3 border-t border-line first:border-t-0">
                <label className="flex flex-1 items-center gap-3 text-sm">
                  <input type="checkbox" className="h-5 w-5 accent-green" disabled={!r.meals_on} checked={!!t} onChange={(e) => update({ meals: { ...r.meals, [s.id]: e.target.checked ? "12:00" : null } })} />
                  {s.label}
                </label>
                <input type="time" aria-label={`Hora do ${s.label}`} className={timeCls} disabled={!r.meals_on || !t} value={t ?? ""} onChange={(e) => update({ meals: { ...r.meals, [s.id]: e.target.value } })} />
              </li>
            );
          })}
        </ul>
      </Card>

      <Card>
        <div className="flex items-center gap-3"><div className="flex-1"><div className="font-semibold">Água</div><div className="text-[13px] text-muted">Para quando chegares à meta do dia</div></div><Toggle label="Lembretes de água" on={r.water_on} onChange={(v) => update({ water_on: v })} /></div>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          A cada
          <select aria-label="Intervalo em horas" className={timeCls} disabled={!r.water_on} value={r.water_every_h} onChange={(e) => update({ water_every_h: Number(e.target.value) })}>
            {[1, 2, 3, 4].map((h) => <option key={h} value={h}>{h} h</option>)}
          </select>
          entre
          <input type="time" aria-label="Início" className={timeCls} disabled={!r.water_on} value={r.water_from} onChange={(e) => update({ water_from: e.target.value })} />
          e
          <input type="time" aria-label="Fim" className={timeCls} disabled={!r.water_on} value={r.water_to} onChange={(e) => update({ water_to: e.target.value })} />
        </div>
      </Card>

      <Card className="flex flex-col gap-1">
        <div className="flex min-h-[52px] items-center gap-3">
          <div className="flex-1"><div className="font-semibold">Pesagem da manhã</div><div className="text-[13px] text-muted">Só se ainda não te pesaste</div></div>
          <input type="time" aria-label="Hora da pesagem" className={timeCls} disabled={!r.weigh_on} value={r.weigh_at} onChange={(e) => update({ weigh_at: e.target.value })} />
          <Toggle label="Lembrete de pesagem" on={r.weigh_on} onChange={(v) => update({ weigh_on: v })} />
        </div>
        <div className="flex min-h-[52px] items-center gap-3 border-t border-line">
          <div className="flex-1"><div className="font-semibold">Treino</div><div className="text-[13px] text-muted">Só nos dias de treino</div></div>
          <input type="time" aria-label="Hora do treino" className={timeCls} disabled={!r.workout_on} value={r.workout_at} onChange={(e) => update({ workout_at: e.target.value })} />
          <Toggle label="Lembrete de treino" on={r.workout_on} onChange={(v) => update({ workout_on: v })} />
        </div>
      </Card>
      <p className="text-center text-xs text-muted">Os lembretes chegam com até 15 min de diferença da hora marcada.</p>
    </Screen>
  );
}
