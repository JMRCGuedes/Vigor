"use client";
import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { Button, Card, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { WD_LETTER, addDays, mondayOf, nf, parseIso, today } from "@/lib/format";
import { dayPlan, ingredientLabel, nextAlternative, pantryFoodSet, setOverride } from "@/lib/meals";
import { logRecipe } from "@/lib/log";

export default function Alimentacao() {
  const { logs, pantry, reload } = useCore();
  const [date, setDate] = useState(today());
  const [, setTick] = useState(0);
  const t = useToday(date);
  if (!t) return null;
  const mon = mondayOf(today());
  const plan = dayPlan(date, t.target);
  const have = pantryFoodSet(pantry);

  async function quickLog(slot: string) {
    const m = plan.find((x) => x.slot === slot)!;
    await logRecipe(date, slot, m.recipe, m.scale);
    reload(["logs"]);
  }
  async function remove(id: number) {
    await supabase.from("food_logs").delete().eq("id", id);
    reload(["logs"]);
  }
  function swap(slot: string, current: string) {
    const alt = nextAlternative(slot, current, have);
    setOverride(date, slot, alt.id);
    setTick((x) => x + 1);
  }

  return (
    <Screen title="Plano alimentar" action={<Link href="/despensa" className="min-h-[44px] content-center text-sm font-semibold text-green">Despensa</Link>}>
      <div className="flex justify-between gap-1">
        {Array.from({ length: 7 }, (_, i) => addDays(mon, i)).map((d, i) => {
          const on = d === date;
          const hasLogs = logs.some((l) => l.date === d);
          return (
            <button key={d} onClick={() => setDate(d)} aria-pressed={on} className={`flex h-[60px] flex-1 flex-col items-center justify-center rounded-2xl ${on ? "bg-ink text-white" : "bg-white text-ink"}`}>
              <span className={`text-xs ${on ? "opacity-75" : "text-muted"}`}>{WD_LETTER[i + 1]}</span>
              <span className="font-display text-lg font-bold">{parseIso(d).getDate()}</span>
              <span className={`h-1 w-1 rounded-full ${hasLogs ? (on ? "bg-white" : "bg-green") : "bg-transparent"}`} />
            </button>
          );
        })}
      </div>

      <Card className="flex items-center justify-between !py-3">
        <div><span className="font-display text-xl font-bold">{nf(t.eaten.kcal)}</span> <span className="text-sm text-muted">de {nf(t.target)} kcal</span></div>
        <div className="text-[13px] text-muted">P {Math.round(t.eaten.protein)} · H {Math.round(t.eaten.carbs)} · G {Math.round(t.eaten.fat)}</div>
      </Card>

      {plan.map((m) => {
        const entries = t.dayLogs.filter((l) => l.meal === m.slot);
        const logged = entries.length > 0;
        return (
          <Card key={m.slot} className={logged ? "!border-green" : ""}>
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold uppercase tracking-[.06em] text-muted">{m.label}</div>
              {logged ? <span className="flex items-center gap-1 text-xs font-semibold text-green"><Icon name="check" size={14} /> {nf(entries.reduce((s, e) => s + Number(e.kcal), 0))} kcal</span> : <span className="text-xs text-muted">{nf(m.kcal)} kcal</span>}
            </div>
            {logged ? (
              <ul className="mt-2 flex flex-col gap-1">
                {entries.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-sm">
                    <span className="flex-1">{e.name} <span className="text-muted">· {e.amount}</span></span>
                    <span className="text-muted">{nf(Number(e.kcal))}</span>
                    <button aria-label={`Apagar ${e.name}`} onClick={() => remove(e.id)} className="flex h-9 w-9 items-center justify-center rounded-full text-muted active:bg-line"><Icon name="x" size={16} /></button>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <Link href={`/receitas/${m.recipe.id}?k=${Math.round(m.kcal)}&slot=${m.slot}&d=${date}`} className="mt-1.5 block font-semibold">{m.recipe.name}</Link>
                <ul className="mt-2 flex flex-col gap-1 border-t border-line pt-2">
                  {m.recipe.ing.filter(([id]) => id !== "especiarias").map(([id, g]) => {
                    const lab = ingredientLabel(id, g * m.scale);
                    return (
                      <li key={id} className="flex items-baseline gap-2 text-[13px]">
                        <span className="flex-1">{lab.name}{lab.hint && <span className="text-muted"> · {lab.hint}</span>}</span>
                        <span className="shrink-0 font-semibold">{lab.qty}</span>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-1 text-xs text-muted">P {Math.round(m.protein)} g · H {Math.round(m.carbs)} g · G {Math.round(m.fat)} g</div>
              </>
            )}
            <div className="mt-3 flex gap-2">
              {!logged && <button onClick={() => quickLog(m.slot)} className="min-h-[40px] flex-1 rounded-xl bg-green-soft text-sm font-semibold text-green">Comi isto</button>}
              {!logged && <button onClick={() => swap(m.slot, m.recipe.id)} aria-label="Trocar receita" className="flex min-h-[40px] items-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold"><Icon name="swap" size={16} />Trocar</button>}
              <Link href={`/registo?meal=${m.slot}&d=${date}`} className="flex min-h-[40px] items-center justify-center rounded-xl border border-line px-3 text-sm font-semibold">{logged ? "Adicionar" : "Outra coisa"}</Link>
            </div>
          </Card>
        );
      })}

      <div className="flex gap-2">
        <Button href="/compras" variant="ghost" className="flex-1"><Icon name="cart" size={18} />Lista de compras</Button>
        <Button href="/receitas" variant="ghost" className="flex-1"><Icon name="search" size={18} />Receitas</Button>
      </div>
    </Screen>
  );
}
