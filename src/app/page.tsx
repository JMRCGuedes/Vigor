"use client";
import Link from "next/link";
import { useCore, useToday } from "@/lib/store";
import { Bar, Card, Eyebrow, Ring, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { addDays, longDate, nf, today, weekday } from "@/lib/format";
import { weekPlan, sessionKcal } from "@/lib/training";
import { SLOTS, currentSlot, dayPlan } from "@/lib/meals";

export default function Hoje() {
  const { profile, weights, workouts } = useCore();
  const t = useToday();
  if (!profile || !t) return null;
  const date = today();
  const remaining = Math.round(t.target - t.eaten.kcal);
  const plan = weekPlan(profile.equipment, profile.training_days, profile.goal);
  const session = plan[weekday(date)];
  const doneToday = workouts.some((w) => w.date === date && !w.skipped);
  const meals = dayPlan(date, t.target);
  const loggedSlots = new Set(t.dayLogs.map((l) => l.meal));
  const startIdx = SLOTS.findIndex((s) => s.id === currentSlot());
  const nextMeal = meals.slice(startIdx).find((m) => !loggedSlots.has(m.slot)) ?? meals.find((m) => !loggedSlots.has(m.slot));
  const weekAgo = [...weights].reverse().find((w) => w.date <= addDays(date, -7));
  const weekDelta = weekAgo ? t.weight - Number(weekAgo.kg) : null;

  return (
    <Screen
      subtitle={longDate(date)}
      title={`Olá, ${profile.name?.split(" ")[0] ?? ""}`}
      action={
        <Link href="/objetivos" aria-label="Objetivos" className="flex h-11 w-11 items-center justify-center rounded-full bg-green-soft text-green">
          <Icon name="target" />
        </Link>
      }
    >
      <Card>
        <Link href="/metabolismo" className="flex items-center gap-[18px]">
          <Ring value={t.eaten.kcal / t.target} label={`${Math.round((t.eaten.kcal / t.target) * 100)}% da meta`} color={remaining < 0 ? "#B4501A" : "#1E6B4A"}>
            <div className="font-display text-[32px] font-bold leading-none">{nf(Math.abs(remaining))}</div>
            <div className="mt-1 text-xs text-muted">{remaining < 0 ? "kcal acima" : "kcal restantes"}</div>
          </Ring>
          <div className="flex flex-1 flex-col gap-3">
            <div><div className="text-xs text-muted">Meta</div><div className="font-bold">{nf(t.target)} kcal</div></div>
            <div><div className="text-xs text-muted">Consumidas</div><div className="font-bold text-green">{nf(t.eaten.kcal)} kcal</div></div>
            <div><div className="text-xs text-muted">Gastas (estimativa)</div><div className="font-bold text-orange">{nf(t.burned)} kcal</div></div>
          </div>
        </Link>
        <div className="mt-4 flex gap-3">
          {([["Proteína", t.eaten.protein, t.macros.protein, "#1E6B4A"], ["Hidratos", t.eaten.carbs, t.macros.carbs, "#2A5DA3"], ["Gordura", t.eaten.fat, t.macros.fat, "#B4501A"]] as const).map(([l, v, g, c]) => (
            <div key={l} className="flex flex-1 flex-col gap-1.5">
              <div className="text-xs text-muted">{l}</div>
              <Bar value={v / g} color={c} />
              <div className="text-[13px] font-semibold">{Math.round(v)}<span className="font-normal text-muted"> / {g} g</span></div>
            </div>
          ))}
        </div>
      </Card>

      {session.kind === "descanso" ? (
        <Link href="/treino" className="flex items-center gap-3.5 rounded-[20px] bg-ink p-4 text-white">
          <div className="flex-1">
            <div className="text-xs font-semibold uppercase tracking-[.06em] opacity-75">Hoje</div>
            <div className="my-1 font-display text-[19px] font-bold">Descanso ativo</div>
            <div className="text-[13px] opacity-80">Caminhada de 30 min ou mobilidade leve</div>
          </div>
        </Link>
      ) : (
        <Link href="/treino/sessao" className="flex items-center gap-3.5 rounded-[20px] bg-ink p-4 text-white">
          <div className="flex-1">
            <div className="text-xs font-semibold uppercase tracking-[.06em] opacity-75">{doneToday ? "Treino feito ✓" : "Treino de hoje"}</div>
            <div className="my-1 font-display text-[19px] font-bold">{session.title}</div>
            <div className="text-[13px] opacity-80">{session.minutes} min · {session.exercises.length} exercícios · ~{nf(sessionKcal(session.kind, session.minutes, t.weight))} kcal</div>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white"><Icon name={doneToday ? "check" : "play"} size={20} color="#15211B" /></div>
        </Link>
      )}

      {nextMeal && (
        <Card>
          <div className="flex items-center justify-between">
            <Eyebrow>Próxima refeição · {nextMeal.label}</Eyebrow>
            <Link href="/alimentacao" className="text-[13px] font-semibold text-green">Ver plano</Link>
          </div>
          <Link href={`/receitas/${nextMeal.recipe.id}?k=${Math.round(nextMeal.kcal)}`} className="block">
            <div className="mt-2 mb-0.5 text-base font-bold">{nextMeal.recipe.name}</div>
            <div className="text-[13px] text-muted">{nf(nextMeal.kcal)} kcal · {nf(nextMeal.protein)} g proteína</div>
          </Link>
          <Link href={`/receitas?slot=${nextMeal.slot}`} className="mt-3 flex items-center gap-2 rounded-[14px] bg-green-soft p-3 text-sm font-semibold text-green">
            <Icon name="swap" size={18} color="#1E6B4A" />
            Não tens isto? Ver o que dá para fazer
          </Link>
        </Card>
      )}

      <div className="flex gap-2.5">
        <Link href="/habitos" className="flex flex-1 flex-col gap-2 rounded-[20px] border border-line bg-white p-3.5">
          <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-blue-soft"><Icon name="drop" size={18} color="#2A5DA3" /></div>
          <div className="font-display text-lg font-bold">{nf(t.stats.water_ml / 1000, 2).replace(/0$/, "")} L</div>
          <div className="text-xs text-muted">Água · meta {nf(profile.water_goal_ml / 1000, 1)}</div>
        </Link>
        <Link href="/habitos" className="flex flex-1 flex-col gap-2 rounded-[20px] border border-line bg-white p-3.5">
          <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-orange-soft"><Icon name="steps" size={18} color="#B4501A" /></div>
          <div className="font-display text-lg font-bold">{nf(t.stats.steps)}</div>
          <div className="text-xs text-muted">Passos</div>
        </Link>
        <Link href="/progresso" className="flex flex-1 flex-col gap-2 rounded-[20px] border border-line bg-white p-3.5">
          <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-green-soft"><Icon name="chart" size={18} color="#1E6B4A" /></div>
          <div className="font-display text-lg font-bold">{nf(t.weight, 1)} kg</div>
          <div className="text-xs text-muted">{weekDelta == null ? "Regista o peso" : `${weekDelta <= 0 ? "−" : "+"}${nf(Math.abs(weekDelta), 1)} esta semana`}</div>
        </Link>
      </div>
    </Screen>
  );
}
