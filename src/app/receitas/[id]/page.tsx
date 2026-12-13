"use client";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCore } from "@/lib/store";
import { useQueryParam } from "@/lib/useQuery";
import { Button, Card, Chip, Eyebrow, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { FOOD_BY_ID } from "@/lib/foods";
import { RECIPE_BY_ID, recipeMacros, scaleFor } from "@/lib/recipes";
import { SLOTS, currentSlot, ingredientLabel, pantryFoodSet, qtyLabel } from "@/lib/meals";
import { logRecipe } from "@/lib/log";
import { nf, today } from "@/lib/format";

export default function ReceitaPage() {
  const k = useQueryParam("k");
  const slot = useQueryParam("slot");
  const d = useQueryParam("d");
  if (k === undefined || slot === undefined || d === undefined) return null;
  return <Receita k={k ? Number(k) : null} slot={slot ?? currentSlot()} date={d ?? today()} />;
}

function Receita({ k, slot, date }: { k: number | null; slot: string; date: string }) {
  const { id } = useParams<{ id: string }>();
  const { pantry, reload } = useCore();
  const router = useRouter();
  const [meal, setMeal] = useState(slot);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const r = RECIPE_BY_ID[id];
  if (!r) return <Screen title="Receita" back><p>Receita não encontrada.</p></Screen>;
  const scale = k ? scaleFor(r, k) : 1;
  const m = recipeMacros(r, scale);
  const have = pantryFoodSet(pantry);
  const missing = r.ing.filter(([fid]) => !FOOD_BY_ID[fid]?.basic && !have.has(fid));
  const nonBasic = r.ing.filter(([fid]) => !FOOD_BY_ID[fid]?.basic);

  async function add() {
    setBusy(true);
    await logRecipe(date, meal, r, scale);
    await reload(["logs"]);
    router.back();
  }
  async function toShopping() {
    await supabase.from("shopping_items").insert(missing.map(([fid, g]) => ({ name: FOOD_BY_ID[fid].name, section: FOOD_BY_ID[fid].section, qty: qtyLabel(FOOD_BY_ID[fid], g * scale) })));
    setAdded(true);
  }

  return (
    <Screen title="Receita" back footer={<Button className="w-full" onClick={add} disabled={busy}>Adicionar ao registo</Button>}>
      <div>
        <h2 className="font-display text-[26px] font-bold leading-tight">{r.name}</h2>
        <div className="mt-1 text-sm text-muted">1 dose · {r.minutes} min{k ? " · porção ajustada ao teu plano" : ""}</div>
      </div>
      <div className="grid grid-cols-4 gap-2 text-center">
        {[[nf(m.kcal), "kcal", "#15211B"], [`${nf(m.protein)} g`, "proteína", "#1E6B4A"], [`${nf(m.carbs)} g`, "hidratos", "#2A5DA3"], [`${nf(m.fat)} g`, "gordura", "#B4501A"]].map(([v, l, c]) => (
          <div key={l} className="rounded-2xl border border-line bg-white p-2.5"><div className="font-display text-lg font-bold" style={{ color: c }}>{v}</div><div className="text-xs text-muted">{l}</div></div>
        ))}
      </div>
      <div>
        <Eyebrow className="mb-2">Registar como</Eyebrow>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {SLOTS.map((s) => <Chip key={s.id} on={meal === s.id} onClick={() => setMeal(s.id)}>{s.label}</Chip>)}
        </div>
      </div>
      <Card>
        <div className="mb-2 flex items-center justify-between">
          <Eyebrow>Ingredientes</Eyebrow>
          <span className="text-xs font-semibold text-green">{nonBasic.length - missing.length} de {nonBasic.length} em casa</span>
        </div>
        <ul>
          {r.ing.map(([fid, g]) => {
            const lab = ingredientLabel(fid, g * scale);
            const ok = FOOD_BY_ID[fid]?.basic || have.has(fid);
            return (
              <li key={fid} className="flex min-h-[40px] items-center gap-2 border-t border-line text-sm first:border-t-0">
                <span className={`flex h-5 w-5 items-center justify-center rounded-full ${ok ? "bg-green text-white" : "border border-orange text-orange"}`}>{ok ? <Icon name="check" size={12} /> : null}</span>
                <span className="flex-1 py-1.5">{lab.name}{lab.hint && <span className="block text-xs text-muted">{lab.hint}</span>}</span>
                <span className="font-semibold">{lab.qty}</span>
              </li>
            );
          })}
        </ul>
        {missing.length > 0 && (
          <button onClick={toShopping} disabled={added} className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-orange-soft text-sm font-semibold text-orange">
            <Icon name="cart" size={16} />{added ? "Adicionado à lista de compras" : `Juntar ${missing.length} em falta à lista de compras`}
          </button>
        )}
      </Card>
      <Card>
        <Eyebrow className="mb-2">Preparação</Eyebrow>
        <ol className="flex flex-col gap-3">
          {r.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-soft text-xs font-bold text-green">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </Card>
    </Screen>
  );
}
