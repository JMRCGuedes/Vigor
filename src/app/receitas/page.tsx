"use client";
import Link from "next/link";
import { useState } from "react";
import { useCore, useToday } from "@/lib/store";
import { useQueryParam } from "@/lib/useQuery";
import { Chip, Screen } from "@/components/ui";
import { FOOD_BY_ID } from "@/lib/foods";
import { SLOTS, SLOT_LABEL, currentSlot, pantryFoodSet, suggestions } from "@/lib/meals";
import type { MealType } from "@/lib/recipes";
import { nf } from "@/lib/format";

const TYPES: { id: MealType; label: string }[] = [
  { id: "pa", label: "Pequeno-almoço" }, { id: "principal", label: "Almoço / jantar" }, { id: "lanche", label: "Lanche" }, { id: "ceia", label: "Ceia" },
];

export default function ReceitasPage() {
  const slot = useQueryParam("slot");
  if (slot === undefined) return null;
  return <Receitas slot={slot ?? currentSlot()} />;
}

function Receitas({ slot }: { slot: string }) {
  const { pantry } = useCore();
  const t = useToday();
  const s = SLOTS.find((x) => x.id === slot) ?? SLOTS[4];
  const [type, setType] = useState<MealType>(s.type);
  const [must, setMust] = useState<string[]>([]);
  if (!t) return null;
  const remaining = Math.max(0, t.target - t.eaten.kcal);
  const remainingP = Math.max(0, t.macros.protein - t.eaten.protein);
  const share = SLOTS.find((x) => x.type === type)?.share ?? 0.25;
  const kcal = Math.round(remaining > 300 ? Math.min(remaining, t.target * share * 1.15) : t.target * share);
  const have = pantryFoodSet(pantry);
  const proteins = [...have].filter((id) => FOOD_BY_ID[id]?.cat === "Proteína");
  const list = suggestions({ pantry, kcal, type, must });

  return (
    <Screen title={`Sugestões${type === s.type ? ` para o ${SLOT_LABEL[s.id].toLowerCase()}` : ""}`} back>
      <p className="text-sm leading-relaxed text-muted">
        Tens <b className="text-ink">{nf(remaining)} kcal</b> e <b className="text-ink">{nf(remainingP)} g de proteína</b> por usar hoje. Estas receitas estão ajustadas ao plano e ordenadas pelo que tens em casa.
      </p>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {TYPES.map((x) => <Chip key={x.id} on={type === x.id} onClick={() => setType(x.id)}>{x.label}</Chip>)}
      </div>
      {proteins.length > 0 && (
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {proteins.map((id) => <Chip key={id} on={must.includes(id)} onClick={() => setMust(must.includes(id) ? must.filter((m) => m !== id) : [...must, id])}>{FOOD_BY_ID[id].name.replace(/^Peito de (\w)/, (_, c: string) => c.toUpperCase())}</Chip>)}
        </div>
      )}
      {pantry.length === 0 && <Link href="/despensa" className="rounded-2xl bg-orange-soft p-3 text-sm text-orange">A despensa está vazia — adiciona o que tens em casa para as sugestões usarem isso.</Link>}
      {list.length === 0 && <p className="text-sm text-muted">Nenhuma receita com esses ingredientes.</p>}
      {list.map((r) => (
        <Link key={r.recipe.id} href={`/receitas/${r.recipe.id}?k=${Math.round(r.kcal)}&slot=${slot}`} className="rounded-[20px] border border-line bg-white p-4">
          <div className="font-semibold">{r.recipe.name}</div>
          <div className="text-[13px] text-muted">{nf(r.kcal)} kcal · {nf(r.protein)} g proteína · {r.recipe.minutes} min</div>
          <div className={`mt-2 text-[13px] font-semibold ${r.missing.length ? "text-orange" : "text-green"}`}>
            {r.missing.length ? `Falta: ${r.missing.map((m) => FOOD_BY_ID[m].name.toLowerCase()).join(", ")}` : "Tens todos os ingredientes"}
          </div>
        </Link>
      ))}
    </Screen>
  );
}
