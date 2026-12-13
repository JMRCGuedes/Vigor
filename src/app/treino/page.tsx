"use client";
import Link from "next/link";
import { useCore, useToday } from "@/lib/store";
import { Card, Eyebrow, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { EXERCISE_BY_ID, equipmentLabel, sessionKcal, suggestion, weekPlan } from "@/lib/training";
import { WD_SHORT, addDays, daysBetween, mondayOf, nf, today, weekday } from "@/lib/format";

export default function Treino() {
  const { profile, workouts } = useCore();
  const t = useToday();
  if (!profile || !t) return null;
  const plan = weekPlan(profile.equipment, profile.training_days, profile.goal);
  const mon = mondayOf(today());
  const weekN = Math.max(1, Math.floor(daysBetween(mondayOf(profile.start_date ?? today()), mon) / 7) + 1);
  const thisWeek = workouts.filter((w) => w.date >= mon);
  const done = thisWeek.filter((w) => !w.skipped);
  const minutes = done.reduce((s, w) => s + (w.duration_min ?? 0), 0);
  const kcal = done.reduce((s, w) => s + (w.kcal ?? 0), 0);
  const planned = Object.values(plan).filter((s) => s.kind !== "descanso").length;
  const phase = weekN % 4 === 0 ? "Deload (mais leve)" : weekN <= 4 ? "Adaptação" : weekN <= 8 ? "Hipertrofia" : "Força";

  // Dica de progressão: um exercício do plano onde bateste o topo das reps
  const history = workouts.filter((w) => !w.skipped);
  let tip: string | null = null;
  for (const s of Object.values(plan)) {
    for (const ex of s.exercises) {
      const sg = suggestion(history, ex);
      if (sg.up) {
        tip = `Completaste todas as séries de ${EXERCISE_BY_ID[ex.id].name.toLowerCase()} no topo das repetições: na próxima ${sg.weight ? `sobe para ${nf(sg.weight, 1)} kg` : `faz ${sg.reps} repetições`}.`;
        break;
      }
    }
    if (tip) break;
  }

  return (
    <Screen title="Plano de treino" action={<Link href="/equipamento" className="min-h-[44px] content-center text-sm font-semibold text-green">Equipamento</Link>}>
      <div className="text-sm text-muted">Semana {weekN} · Fase: {phase} · {planned} dias</div>
      <div className="flex gap-2.5">
        {[[`${done.length}/${planned}`, "Treinos feitos"], [minutes >= 60 ? `${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`, "Tempo total"], [nf(kcal), "kcal gastas"]].map(([v, l]) => (
          <Card key={l} className="flex-1 !p-3.5"><div className="font-display text-xl font-bold">{v}</div><div className="text-xs text-muted">{l}</div></Card>
        ))}
      </div>
      <Eyebrow className="pt-1">Esta semana</Eyebrow>
      <div className="flex flex-col gap-2">
        {[1, 2, 3, 4, 5, 6, 7].map((d) => {
          const s = plan[d];
          const date = addDays(mon, d - 1);
          const w = thisWeek.find((x) => x.date === date);
          const isToday = date === today();
          const status = w ? (w.skipped ? "Saltado" : "Feito") : isToday ? "Hoje" : null;
          const rest = s.kind === "descanso";
          const inner = (
            <>
              <div className={`w-10 text-sm font-bold ${isToday ? "text-green" : "text-muted"}`}>{WD_SHORT[d]}</div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{s.title}</div>
                <div className="truncate text-[13px] text-muted">{rest ? "Caminhada 30 min" : `${equipmentLabel(s.equipment)} · ${s.minutes} min`}</div>
              </div>
              {status && <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${status === "Feito" ? "bg-green-soft text-green" : status === "Hoje" ? "bg-ink text-white" : "bg-bg text-muted"}`}>{status}</span>}
              {!rest && <Icon name="chevron" size={18} color="#58635C" />}
            </>
          );
          const cls = `flex min-h-[64px] items-center gap-3 rounded-2xl border bg-white px-3.5 py-2.5 ${isToday ? "border-green" : "border-line"}`;
          return rest ? <div key={d} className={cls}>{inner}</div> : <Link key={d} href={`/treino/sessao?d=${d}`} className={cls}>{inner}</Link>;
        })}
      </div>
      {tip && (
        <div className="flex gap-3 rounded-[20px] bg-green-soft p-4 text-sm leading-relaxed">
          <Icon name="bolt" color="#1E6B4A" className="shrink-0" />
          <p><b>Progressão automática.</b> {tip}</p>
        </div>
      )}
      <p className="text-xs text-muted">Estimativa para hoje: ~{nf(sessionKcal(plan[weekday(today())].kind, plan[weekday(today())].minutes, t.weight))} kcal.</p>
    </Screen>
  );
}
