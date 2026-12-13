"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { useQueryParam } from "@/lib/useQuery";
import { Button, Screen, Sheet } from "@/components/ui";
import { Icon } from "@/components/icons";
import { EXERCISE_BY_ID, alternatives, sessionKcal, suggestion, weekPlan, type PlannedExercise } from "@/lib/training";
import { addDays, mondayOf, nf, today, weekday } from "@/lib/format";
import type { WorkoutSet } from "@/lib/types";

export default function SessaoPage() {
  const d = useQueryParam("d");
  if (d === undefined) return null;
  return <Sessao key={d ?? "hoje"} day={d ? Number(d) : weekday(today())} />;
}

type ExState = { plan: PlannedExercise; sets: WorkoutSet[]; up: boolean };

function Sessao({ day }: { day: number }) {
  const { profile, workouts, reload } = useCore();
  const t = useToday();
  const router = useRouter();
  const session = useMemo(() => (profile ? weekPlan(profile.equipment, profile.training_days, profile.goal)[day] : null), [profile, day]);
  const history = useMemo(() => workouts.filter((w) => !w.skipped), [workouts]);
  const build = (p: PlannedExercise): ExState => {
    const sg = suggestion(history, p);
    return { plan: p, up: sg.up, sets: Array.from({ length: p.sets }, () => ({ ex: p.id, weight: sg.weight, reps: sg.reps, done: false })) };
  };
  const [items, setItems] = useState<ExState[]>(() => (session ? session.exercises.map(build) : []));
  const [idx, setIdx] = useState(0);
  const [rest, setRest] = useState(0);
  const [swap, setSwap] = useState(false);
  const [saving, setSaving] = useState(false);
  const startedAt = useRef(0);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  useEffect(() => {
    if (rest <= 0) return;
    const id = setTimeout(() => setRest((r) => r - 1), 1000);
    if (rest === 1 && "vibrate" in navigator) navigator.vibrate?.(300);
    return () => clearTimeout(id);
  }, [rest]);

  if (!profile || !t || !session) return null;
  if (!items.length) {
    return (
      <Screen title={session.title} back="/treino">
        <p className="text-muted">Dia de descanso ativo: faz uma caminhada de 30 min ou 10 min de mobilidade.</p>
      </Screen>
    );
  }
  const cur = items[idx];
  const ex = EXERCISE_BY_ID[cur.plan.id];
  const nextItem = items[idx + 1];
  const nextSet = cur.sets.findIndex((s) => !s.done);
  const usesWeight = ex.needs.some((n) => ["halteres", "kettlebell", "barra_discos"].includes(n));
  const sessionDate = addDays(mondayOf(today()), day - 1) > today() ? today() : addDays(mondayOf(today()), day - 1);

  const updateSet = (si: number, patch: Partial<WorkoutSet>) =>
    setItems((xs) => xs.map((x, i) => (i === idx ? { ...x, sets: x.sets.map((s, j) => (j === si ? { ...s, ...patch } : s)) } : x)));

  function setDone() {
    if (nextSet === -1) return;
    const cur2 = cur.sets[nextSet];
    updateSet(nextSet, { done: true });
    // propaga peso/reps para as séries seguintes por fazer
    setItems((xs) => xs.map((x, i) => (i === idx ? { ...x, sets: x.sets.map((s, j) => (j > nextSet && !s.done ? { ...s, weight: cur2.weight } : s)) } : x)));
    if (nextSet === cur.sets.length - 1) {
      if (idx < items.length - 1) { setIdx(idx + 1); setRest(cur.plan.rest); }
    } else setRest(cur.plan.rest);
  }

  async function finish(skipped = false) {
    setSaving(true);
    const sets = items.flatMap((x) => x.sets);
    const minutes = Math.max(1, Math.round((Date.now() - startedAt.current) / 60000));
    const dur = skipped ? 0 : Math.max(minutes, Math.round(session!.minutes * (sets.filter((s) => s.done).length / sets.length)));
    await supabase.from("workout_sessions").insert({
      date: sessionDate, title: session!.title, duration_min: dur, kcal: skipped ? 0 : sessionKcal(session!.kind, dur, t!.weight), sets: skipped ? [] : sets, skipped,
    });
    await reload(["workouts"]);
    router.replace("/treino");
  }

  const allDone = items.every((x) => x.sets.every((s) => s.done));
  return (
    <Screen
      title={session.title}
      subtitle={`${idx + 1} de ${items.length}`}
      back="/treino"
      action={<button onClick={() => finish(true)} disabled={saving} className="min-h-[44px] px-1 text-sm font-semibold text-muted">Saltar treino</button>}
      footer={
        allDone ? (
          <Button className="w-full" onClick={() => finish()} disabled={saving}>Terminar treino</Button>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setSwap(true)}><Icon name="swap" size={18} />Trocar</Button>
            <Button className="flex-1" onClick={nextSet === -1 ? () => setIdx(Math.min(items.length - 1, idx + 1)) : setDone}>
              {nextSet === -1 ? "Próximo exercício" : "Série feita"}
            </Button>
          </div>
        )
      }
    >
      <div className="flex gap-1" aria-hidden="true">
        {items.map((x, i) => <button key={i} onClick={() => setIdx(i)} className={`h-1.5 flex-1 rounded-full ${x.sets.every((s) => s.done) ? "bg-green" : i === idx ? "bg-ink" : "bg-line"}`} />)}
      </div>
      <div>
        <h2 className="font-display text-[28px] font-bold leading-tight">{ex.name}</h2>
        <div className="text-sm text-muted">{cur.plan.sets} × {cur.plan.reps} · {ex.muscles}</div>
        {ex.tip && <p className="mt-2 text-sm">{ex.tip}</p>}
        {cur.up && <p className="mt-2 rounded-xl bg-green-soft p-2.5 text-sm text-green"><b>Sobe hoje:</b> bateste o topo das repetições da última vez.</p>}
      </div>

      <ul className="flex flex-col gap-2">
        {cur.sets.map((s, si) => (
          <li key={si} className={`flex items-center gap-3 rounded-2xl border p-3 ${s.done ? "border-green bg-green-soft" : si === nextSet ? "border-ink bg-white" : "border-line bg-white"}`}>
            <span className="w-14 text-sm font-semibold">Série {si + 1}</span>
            {usesWeight && (
              <label className="flex items-center gap-1 text-sm">
                <input aria-label={`Peso série ${si + 1}`} type="number" inputMode="decimal" step="0.5" className="h-11 w-16 rounded-xl border border-line bg-white text-center font-semibold" value={s.weight ?? ""} placeholder="kg" onChange={(e) => updateSet(si, { weight: e.target.value === "" ? null : Number(e.target.value) })} />
                kg ×
              </label>
            )}
            {!ex.timed ? (
              <label className="flex items-center gap-1 text-sm">
                <input aria-label={`Repetições série ${si + 1}`} type="number" inputMode="numeric" className="h-11 w-14 rounded-xl border border-line bg-white text-center font-semibold" value={s.reps} onChange={(e) => updateSet(si, { reps: Number(e.target.value) })} />
                reps
              </label>
            ) : (
              <span className="text-sm text-muted">{cur.plan.reps}</span>
            )}
            <button aria-label={s.done ? "Desmarcar série" : "Marcar série feita"} onClick={() => updateSet(si, { done: !s.done })} className={`ml-auto flex h-11 w-11 items-center justify-center rounded-full ${s.done ? "bg-green text-white" : "bg-bg text-muted"}`}>
              <Icon name="check" size={20} />
            </button>
          </li>
        ))}
      </ul>

      {rest > 0 && (
        <div className="flex items-center gap-4 rounded-[20px] bg-ink p-4 text-white">
          <div className="flex-1"><div className="text-xs uppercase tracking-[.06em] opacity-75">Descanso</div><div className="font-display text-4xl font-bold">{Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}</div></div>
          <button onClick={() => setRest((r) => r + 15)} className="min-h-[44px] rounded-xl bg-white/15 px-3 text-sm font-semibold">+15 s</button>
          <button onClick={() => setRest(0)} className="min-h-[44px] rounded-xl bg-white px-3 text-sm font-semibold text-ink">Saltar</button>
        </div>
      )}
      {nextItem && <p className="text-sm text-muted">A seguir: <b className="text-ink">{EXERCISE_BY_ID[nextItem.plan.id].name}</b> · {nextItem.plan.sets} × {nextItem.plan.reps}{nextItem.sets[0].weight ? ` · ${nf(nextItem.sets[0].weight, 1)} kg` : ""}</p>}

      <Sheet open={swap} onClose={() => setSwap(false)} title="Trocar exercício">
        <div className="flex flex-col gap-2">
          {alternatives(profile.equipment, cur.plan.id).map((a) => (
            <button key={a.id} className="rounded-2xl border border-line p-3.5 text-left" onClick={() => { setItems((xs) => xs.map((x, i) => (i === idx ? build({ ...x.plan, id: a.id, reps: a.timed ? "40 s" : x.plan.reps }) : x))); setSwap(false); }}>
              <div className="font-semibold">{a.name}</div><div className="text-[13px] text-muted">{a.muscles}</div>
            </button>
          ))}
          {alternatives(profile.equipment, cur.plan.id).length === 0 && <p className="text-sm text-muted">Não há alternativas com o teu equipamento.</p>}
        </div>
      </Sheet>
    </Screen>
  );
}
