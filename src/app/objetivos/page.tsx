"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { Bar, Button, Card, Eyebrow, Field, Screen, Sheet, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { forecast, latestWeight, plannedDate } from "@/lib/calc";
import { daysBetween, nf, shortDate, today } from "@/lib/format";
import type { Goal } from "@/lib/types";

export default function Objetivos() {
  const { profile, weights } = useCore();
  const t = useToday();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [edit, setEdit] = useState<Partial<Goal> | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase.from("goals").select("*").order("created_at");
    setGoals((data ?? []) as Goal[]);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);
  if (!profile || !t) return null;

  const start = Number(profile.start_weight ?? t.weight);
  const target = Number(profile.target_weight ?? t.weight);
  const current = latestWeight(profile, weights);
  const losing = target < start;
  const done = losing ? start - current : current - start;
  const totalDelta = Math.abs(start - target);
  const left = Math.max(0, losing ? current - target : target - current);
  const eta = forecast(profile, current, weights);
  const planned = profile.target_weight ? plannedDate(profile, target) : null;
  const diffDays = eta && planned ? daysBetween(eta.date, planned) : 0;

  // Marcos de 2 em 2 kg
  const milestones: { kg: number; label: string; date: string; reached: string | null }[] = [];
  if (profile.target_weight && totalDelta >= 1) {
    const stepKg = totalDelta > 12 ? 4 : 2;
    let k = losing ? Math.floor((start - 0.5) / stepKg) * stepKg : Math.ceil((start + 0.5) / stepKg) * stepKg;
    while (losing ? k - target >= 1 : target - k >= 1) {
      milestones.push({ kg: k, label: "", date: plannedDate(profile, k), reached: null });
      k += losing ? -stepKg : stepKg;
    }
    milestones.push({ kg: target, label: "Meta", date: planned!, reached: null });
    for (const m of milestones) {
      const hit = weights.find((w) => (losing ? Number(w.kg) <= m.kg : Number(w.kg) >= m.kg));
      m.reached = hit?.date ?? null;
    }
  }
  const timeline = [
    { kg: start, label: "Início", date: profile.start_date ?? today(), state: "done" as const },
    ...milestones
      .map((m, i) => ({ kg: m.kg, label: m.label || `Marco ${i + 1}`, date: m.reached ?? m.date, state: m.reached ? ("done" as const) : ("todo" as const) }))
      .filter((m) => m.state === "done"),
    { kg: current, label: "Hoje", date: today(), state: "now" as const },
    ...milestones.filter((m) => !m.reached).map((m, i, arr) => ({ kg: m.kg, label: i === arr.length - 1 && m.label ? "Meta" : `Marco ${milestones.length - arr.length + i + 1}`, date: m.date, state: "todo" as const })),
  ];
  const onPace = planned ? current <= start - ((start - target) * Math.min(1, daysBetween(profile.start_date ?? today(), today()) / Math.max(1, daysBetween(profile.start_date ?? today(), planned)))) + 0.3 : true;

  async function saveGoal() {
    if (!edit?.title || edit.target == null) return;
    const row = { title: edit.title, current: Number(edit.current ?? 0), target: Number(edit.target), unit: edit.unit ?? null, lower_is_better: !!edit.lower_is_better };
    if (edit.id) await supabase.from("goals").update(row).eq("id", edit.id);
    else await supabase.from("goals").insert(row);
    setEdit(null);
    load();
  }
  async function removeGoal(id: number) {
    await supabase.from("goals").delete().eq("id", id);
    setEdit(null);
    load();
  }

  return (
    <Screen title="Objetivos" back>
      {profile.target_weight ? (
        <Card>
          <Eyebrow>Objetivo principal</Eyebrow>
          <div className="mt-1 font-display text-[32px] font-bold">{nf(start, 1)} → {nf(target, 1)} kg</div>
          {eta && (
            <div className="text-sm text-muted">
              Previsão: <b className="text-ink">{shortDate(eta.date, true)}</b>
              {eta.basis === "tendência" && planned && Math.abs(diffDays) >= 2 && <> · {nf(Math.abs(diffDays))} dias {diffDays > 0 ? "antes" : "depois"} do previsto</>}
              {eta.basis === "ritmo" && <> · pelo ritmo escolhido</>}
            </div>
          )}
          <div className="mt-4"><Bar value={done / Math.max(0.1, totalDelta)} h={10} /></div>
          <div className="mt-2 flex justify-between text-[13px]">
            <span className="font-semibold text-green">{nf(Math.max(0, done), 1)} kg {losing ? "perdidos" : "ganhos"}</span>
            <span className="text-muted">faltam {nf(left, 1)} kg</span>
          </div>
        </Card>
      ) : (
        <Card><p className="text-sm text-muted">Define um peso alvo no perfil para veres o cronograma.</p></Card>
      )}

      {milestones.length > 0 && (
        <Card>
          <Eyebrow className="mb-3">Cronograma</Eyebrow>
          <ol className="flex flex-col">
            {timeline.map((m, i) => (
              <li key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div className={`mt-1 h-3.5 w-3.5 rounded-full border-2 ${m.state === "done" ? "border-green bg-green" : m.state === "now" ? "border-orange bg-orange" : "border-line bg-white"}`} />
                  {i < timeline.length - 1 && <div className={`w-0.5 flex-1 ${m.state === "todo" ? "bg-line" : "bg-green"}`} />}
                </div>
                <div className="flex flex-1 justify-between pb-4">
                  <div>
                    <div className="text-sm font-semibold">{m.label}</div>
                    <div className="text-[13px] text-muted">
                      {nf(m.kg, 1)} kg{m.state === "done" && i > 0 ? " · conseguido" : ""}{m.state === "now" ? (onPace ? " · no ritmo" : " · um pouco atrás") : ""}
                    </div>
                  </div>
                  <div className="text-[13px] text-muted">{shortDate(m.date)}</div>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      )}

      <div className="flex items-center justify-between pt-1">
        <Eyebrow>Outros objetivos</Eyebrow>
        <button onClick={() => setEdit({ title: "", current: 0, target: 10, unit: "" })} className="flex min-h-[44px] items-center gap-1 text-sm font-semibold text-green"><Icon name="plus" size={16} /> Novo</button>
      </div>
      {goals.length === 0 && <p className="text-sm text-muted">Por exemplo: 10 elevações seguidas, cintura abaixo de 90 cm, correr 5 km.</p>}
      {goals.map((g) => {
        const prog = g.lower_is_better ? (g.current <= g.target ? 1 : g.target / g.current) : g.current / g.target;
        return (
          <button key={g.id} onClick={() => setEdit(g)} className="rounded-[20px] border border-line bg-white p-4 text-left">
            <div className="flex justify-between gap-3"><span className="font-semibold">{g.title}</span><span className="shrink-0 text-sm text-muted">{nf(g.current, 1)} / {nf(g.target, 1)} {g.unit}</span></div>
            <div className="mt-2.5"><Bar value={prog} color={prog >= 1 ? "#1E6B4A" : "#2A5DA3"} /></div>
          </button>
        );
      })}

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar objetivo" : "Novo objetivo"}>
        {edit && (
          <div className="flex flex-col gap-3">
            <Field label="Objetivo"><input className={inputCls} value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="10 elevações seguidas" /></Field>
            <div className="grid grid-cols-3 gap-2">
              <Field label="Atual"><input className={inputCls} type="number" inputMode="decimal" value={edit.current ?? ""} onChange={(e) => setEdit({ ...edit, current: Number(e.target.value) })} /></Field>
              <Field label="Meta"><input className={inputCls} type="number" inputMode="decimal" value={edit.target ?? ""} onChange={(e) => setEdit({ ...edit, target: Number(e.target.value) })} /></Field>
              <Field label="Unidade"><input className={inputCls} value={edit.unit ?? ""} onChange={(e) => setEdit({ ...edit, unit: e.target.value })} placeholder="cm" /></Field>
            </div>
            <label className="flex min-h-[44px] items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-green" checked={!!edit.lower_is_better} onChange={(e) => setEdit({ ...edit, lower_is_better: e.target.checked })} />Menos é melhor (ex.: cintura, tempo)</label>
            <Button onClick={saveGoal}>Guardar</Button>
            {edit.id && <Button variant="ghost" onClick={() => removeGoal(edit.id!)}>Apagar</Button>}
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
