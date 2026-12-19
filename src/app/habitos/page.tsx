"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { upsertStats, useCore, useToday } from "@/lib/store";
import { Bar, Button, Card, Eyebrow, Field, Screen, Sheet, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { addDays, nf, today } from "@/lib/format";
import type { Habit, HabitCheck } from "@/lib/types";

const DEFAULTS = ["Proteína em todas as refeições", "Sem álcool durante a semana", "10 min de mobilidade", "Pesar em jejum", "Ecrãs desligados às 23h"];

export default function Habitos() {
  const { profile, reload, session } = useCore();
  const uid = session?.user.id;
  const t = useToday();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checks, setChecks] = useState<HabitCheck[]>([]);
  const [sheet, setSheet] = useState<"sono" | "passos" | "novo" | null>(null);
  const [val, setVal] = useState("");
  const [val2, setVal2] = useState("");

  const load = useCallback(async () => {
    let { data: hs } = await supabase.from("habits").select("*").eq("active", true).order("created_at");
    const seededKey = `vigor:habits-seeded:${uid}`;
    if (uid && !hs?.length && !localStorage.getItem(seededKey)) {
      localStorage.setItem(seededKey, "1");
      await supabase.from("habits").insert(DEFAULTS.map((name) => ({ name })));
      hs = (await supabase.from("habits").select("*").eq("active", true).order("created_at")).data;
    }
    setHabits((hs ?? []) as Habit[]);
    const { data: cs } = await supabase.from("habit_checks").select("habit_id,date").gte("date", addDays(today(), -120));
    setChecks((cs ?? []) as HabitCheck[]);
  }, [uid]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);
  if (!profile || !t) return null;
  const st = t.stats;
  const cups = Math.round(profile.water_goal_ml / 250);
  const filled = Math.floor(st.water_ml / 250);

  async function setWater(ml: number) {
    await upsertStats(today(), { water_ml: Math.max(0, ml) }, st);
    reload(["stats"]);
  }
  async function saveSheet() {
    if (sheet === "sono") await upsertStats(today(), { sleep_min: Number(val || 0) * 60 + Number(val2 || 0) }, st);
    if (sheet === "passos") await upsertStats(today(), { steps: Number(val.replace(/\D/g, "")) }, st);
    if (sheet === "novo" && val.trim()) { await supabase.from("habits").insert({ name: val.trim() }); load(); }
    setSheet(null);
    reload(["stats"]);
  }
  async function toggle(h: Habit) {
    const on = checks.some((c) => c.habit_id === h.id && c.date === today());
    if (on) {
      setChecks((cs) => cs.filter((c) => !(c.habit_id === h.id && c.date === today())));
      await supabase.from("habit_checks").delete().eq("habit_id", h.id).eq("date", today());
    } else {
      setChecks((cs) => [...cs, { habit_id: h.id, date: today() }]);
      await supabase.from("habit_checks").insert({ habit_id: h.id, date: today() });
    }
  }
  async function archive(h: Habit) {
    await supabase.from("habits").update({ active: false }).eq("id", h.id);
    load();
  }
  const streak = (id: number) => {
    const set = new Set(checks.filter((c) => c.habit_id === id).map((c) => c.date));
    let d = set.has(today()) ? today() : addDays(today(), -1);
    let n = 0;
    while (set.has(d)) { n++; d = addDays(d, -1); }
    return n;
  };
  const sleepH = st.sleep_min != null ? `${Math.floor(st.sleep_min / 60)}h ${String(st.sleep_min % 60).padStart(2, "0")}` : "—";

  return (
    <Screen title="Hábitos" back>
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Icon name="drop" color="#2A5DA3" /><span className="font-semibold">Água</span></div>
          <span className="font-display text-lg font-bold">{nf(st.water_ml / 1000, 2).replace(/0$/, "")} / {nf(profile.water_goal_ml / 1000, 1)} L</span>
        </div>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {Array.from({ length: cups }, (_, i) => (
            <button key={i} aria-label={`${i + 1} copos`} onClick={() => setWater(i + 1 === filled ? i * 250 : (i + 1) * 250)} className={`flex h-12 items-center justify-center rounded-xl ${i < filled ? "bg-blue text-white" : "bg-blue-soft text-blue"}`}>
              <Icon name="drop" size={18} />
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted">Cada copo = 250 ml. Toca para adicionar.</p>
      </Card>

      <div className="flex gap-2.5">
        <button onClick={() => { setVal(st.sleep_min != null ? String(Math.floor(st.sleep_min / 60)) : ""); setVal2(st.sleep_min != null ? String(st.sleep_min % 60) : ""); setSheet("sono"); }} className="flex-1 rounded-[20px] border border-line bg-white p-4 text-left">
          <div className="flex items-center gap-2 text-sm text-muted"><Icon name="moon" size={18} color="#2A5DA3" />Sono</div>
          <div className="mt-1 font-display text-2xl font-bold">{sleepH}</div>
          <div className="text-xs text-muted">meta {Math.floor(profile.sleep_goal_min / 60)}h{String(profile.sleep_goal_min % 60).padStart(2, "0")}</div>
        </button>
        <button onClick={() => { setVal(st.steps ? String(st.steps) : ""); setSheet("passos"); }} className="flex-1 rounded-[20px] border border-line bg-white p-4 text-left">
          <div className="flex items-center gap-2 text-sm text-muted"><Icon name="steps" size={18} color="#B4501A" />Passos</div>
          <div className="mt-1 font-display text-2xl font-bold">{nf(st.steps)}</div>
          <div className="mt-1"><Bar value={st.steps / profile.steps_goal} color="#B4501A" /></div>
        </button>
      </div>

      <div className="flex items-center justify-between pt-1">
        <Eyebrow>Hábitos diários</Eyebrow>
        <button onClick={() => { setVal(""); setSheet("novo"); }} className="flex min-h-[44px] items-center gap-1 text-sm font-semibold text-green"><Icon name="plus" size={16} />Novo</button>
      </div>
      <Card className="!py-1">
        {habits.map((h, i) => {
          const on = checks.some((c) => c.habit_id === h.id && c.date === today());
          const s = streak(h.id);
          return (
            <div key={h.id} className={`flex min-h-[56px] items-center gap-3 ${i ? "border-t border-line" : ""}`}>
              <button aria-label={on ? `Desmarcar ${h.name}` : `Marcar ${h.name}`} onClick={() => toggle(h)} className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${on ? "bg-green text-white" : "border-2 border-line"}`}>{on && <Icon name="check" size={18} />}</button>
              <span className="flex-1 text-sm font-medium">{h.name}</span>
              {s > 0 && <span className="flex items-center gap-0.5 text-sm font-semibold text-orange"><Icon name="flame" size={16} />{s}</span>}
              <button aria-label={`Remover ${h.name}`} onClick={() => archive(h)} className="flex h-9 w-9 items-center justify-center rounded-full text-muted active:bg-line"><Icon name="x" size={14} /></button>
            </div>
          );
        })}
        {habits.length === 0 && <p className="py-3 text-sm text-muted">Sem hábitos. Adiciona um.</p>}
      </Card>

      <Sheet open={!!sheet} onClose={() => setSheet(null)} title={sheet === "sono" ? "Quanto dormiste?" : sheet === "passos" ? "Passos de hoje" : "Novo hábito"}>
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); saveSheet(); }}>
          {sheet === "sono" ? (
            <div className="grid grid-cols-2 gap-2">
              <Field label="Horas"><input autoFocus className={inputCls} inputMode="numeric" value={val} onChange={(e) => setVal(e.target.value)} /></Field>
              <Field label="Minutos"><input className={inputCls} inputMode="numeric" value={val2} onChange={(e) => setVal2(e.target.value)} /></Field>
            </div>
          ) : (
            <Field label={sheet === "passos" ? "Passos" : "Hábito"} hint={sheet === "passos" ? "Copia o número do Saúde (iPhone) ou do Google Fit." : undefined}>
              <input autoFocus className={inputCls} inputMode={sheet === "passos" ? "numeric" : "text"} value={val} onChange={(e) => setVal(e.target.value)} />
            </Field>
          )}
          <Button type="submit">Guardar</Button>
        </form>
      </Sheet>
    </Screen>
  );
}
