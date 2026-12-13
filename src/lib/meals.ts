import { FOODS, FOOD_BY_ID, type Food } from "./foods";
import { RECIPES, RECIPE_BY_ID, recipeMacros, scaleFor, type MealType, type Recipe } from "./recipes";
import { daysBetween, norm } from "./format";
import type { PantryItem } from "./types";

export const SLOTS: { id: string; label: string; share: number; type: MealType }[] = [
  { id: "pa", label: "Pequeno-almoço", share: 0.2, type: "pa" },
  { id: "lanche1", label: "Lanche da manhã", share: 0.08, type: "lanche" },
  { id: "almoco", label: "Almoço", share: 0.28, type: "principal" },
  { id: "lanche2", label: "Lanche", share: 0.1, type: "lanche" },
  { id: "jantar", label: "Jantar", share: 0.26, type: "principal" },
  { id: "ceia", label: "Ceia", share: 0.08, type: "ceia" },
];
export const SLOT_LABEL: Record<string, string> = Object.fromEntries(SLOTS.map((s) => [s.id, s.label]));

/** Refeição sugerida para a hora atual. */
export function currentSlot(hour = new Date().getHours()) {
  if (hour < 10) return "pa";
  if (hour < 12) return "lanche1";
  if (hour < 15) return "almoco";
  if (hour < 18) return "lanche2";
  if (hour < 21) return "jantar";
  return "ceia";
}

/** Associa um item da despensa ao alimento da base (alias mais comprido que encaixa). */
export function foodForName(name: string): Food | null {
  const n = norm(name);
  let best: Food | null = null;
  let bestLen = 0;
  for (const f of FOODS) {
    for (const a of [f.name, ...(f.aliases ?? [])]) {
      const an = norm(a);
      if (n.includes(an) && an.length > bestLen) {
        best = f;
        bestLen = an.length;
      }
    }
  }
  return best;
}
export function pantryFoodSet(pantry: PantryItem[]) {
  const s = new Set<string>();
  for (const p of pantry) {
    const f = foodForName(p.name);
    if (f) s.add(f.id);
  }
  return s;
}
export function missingFor(r: Recipe, have: Set<string>) {
  return r.ing.filter(([id]) => !FOOD_BY_ID[id]?.basic && !have.has(id)).map(([id]) => id);
}

const OVERRIDE_KEY = (date: string, slot: string) => `vigor:plan:${date}:${slot}`;
export function setOverride(date: string, slot: string, recipeId: string) {
  localStorage.setItem(OVERRIDE_KEY(date, slot), recipeId);
}

export type PlannedMeal = { slot: string; label: string; recipe: Recipe; scale: number; kcal: number; protein: number; carbs: number; fat: number };

/** Plano do dia: rotação determinística das receitas, escaladas à meta de cada refeição. */
export function dayPlan(date: string, target: number): PlannedMeal[] {
  const dayN = daysBetween("2026-01-05", date);
  const used: string[] = [];
  return SLOTS.map((s, i) => {
    const pool = RECIPES.filter((r) => r.types.includes(s.type) && !used.includes(r.id));
    let recipe = pool[(dayN * (i + 3) + i * 5 + Math.floor(dayN / 7)) % pool.length];
    if (typeof window !== "undefined") {
      const o = localStorage.getItem(OVERRIDE_KEY(date, s.id));
      if (o && RECIPE_BY_ID[o]) recipe = RECIPE_BY_ID[o];
    }
    used.push(recipe.id);
    const scale = scaleFor(recipe, target * s.share);
    const m = recipeMacros(recipe, scale);
    return { slot: s.id, label: s.label, recipe, scale, ...m };
  });
}

/** Próxima receita alternativa para trocar uma refeição do plano. */
export function nextAlternative(slotId: string, currentId: string, have: Set<string>) {
  const s = SLOTS.find((x) => x.id === slotId)!;
  const pool = RECIPES.filter((r) => r.types.includes(s.type));
  const sorted = [...pool].sort((a, b) => missingFor(a, have).length - missingFor(b, have).length);
  const idx = sorted.findIndex((r) => r.id === currentId);
  return sorted[(idx + 1) % sorted.length];
}

/** Sugestões: receitas que cabem nas kcal que faltam, ordenadas pelo que tens em casa. */
export function suggestions(opts: { pantry: PantryItem[]; kcal: number; type?: MealType; must?: string[] }) {
  const have = pantryFoodSet(opts.pantry);
  return RECIPES.filter((r) => !opts.type || r.types.includes(opts.type))
    .filter((r) => !opts.must?.length || opts.must.every((m) => r.ing.some(([id]) => id === m)))
    .map((r) => {
      const scale = scaleFor(r, Math.max(250, opts.kcal));
      const m = recipeMacros(r, scale);
      const missing = missingFor(r, have);
      return { recipe: r, scale, missing, ...m };
    })
    .sort((a, b) => a.missing.length - b.missing.length || b.protein / b.kcal - a.protein / a.kcal);
}

/** Lista de compras: soma os ingredientes do plano para os dias indicados, sem o que já há em casa. */
export function shoppingFromPlan(dates: string[], target: number, pantry: PantryItem[]) {
  const have = pantryFoodSet(pantry);
  const totals = new Map<string, number>();
  for (const d of dates)
    for (const m of dayPlan(d, target))
      for (const [id, g] of m.recipe.ing) {
        const f = FOOD_BY_ID[id];
        if (!f || f.basic || have.has(id)) continue;
        totals.set(id, (totals.get(id) ?? 0) + g * m.scale);
      }
  return [...totals.entries()].map(([id, g]) => {
    const f = FOOD_BY_ID[id];
    return { name: f.name, section: f.section, qty: qtyLabel(f, g) };
  });
}

export function qtyLabel(f: Food, grams: number) {
  if (f.unit) {
    const n = Math.max(1, Math.ceil(grams / f.unit.g));
    return `${n} ${f.unit.label}`;
  }
  if (f.id === "leite") return `${Math.ceil(grams / 1000)} L`;
  if (grams >= 1000) return `${(Math.ceil(grams / 100) / 10).toString().replace(".", ",")} kg`;
  return `${Math.ceil(grams / 50) * 50} g`;
}

/** ½, 1, 1½, 2… (arredonda a meios) */
function frac(n: number) {
  const r = Math.max(0.5, Math.round(n * 2) / 2);
  const whole = Math.floor(r);
  return r - whole ? (whole ? `${whole}½` : "½") : String(whole);
}
const plural = (n: number, one: string, many: string) => (Math.round(n * 2) / 2 > 1 ? many : one);

const MEATS = ["frango", "peru", "carne_picada", "salmao", "pescada", "camarao", "tofu"];
const COOK: Record<string, number> = { arroz: 3, massa: 2.3, quinoa: 2.7, cuscuz: 2.5, lentilhas: 2.5 };
const LEAFY = ["espinafres", "alface"];
const VEG = ["brocolos", "cogumelos", "courgette", "frutos_vermelhos", "tomate_pelado"];

/** Quantidade em gramas + equivalência caseira. */
export function ingredientLabel(id: string, grams: number): { name: string; qty: string; hint?: string } {
  const f = FOOD_BY_ID[id];
  if (!f) return { name: id, qty: "" };
  if (f.id === "especiarias") return { name: "Sal, pimenta e especiarias", qty: "q.b." };
  const g = Math.round(grams / 5) * 5 || Math.round(grams);
  if (f.unit && f.unit.g < 20) {
    const n = Math.max(0.5, grams / f.unit.g);
    return { name: f.name, qty: `${frac(n)} ${f.unit.label}`, hint: `${Math.round(grams)} g` };
  }
  if (MEATS.includes(id)) {
    const p = grams / 110;
    return { name: f.name, qty: `${g} g`, hint: `peso cru · ≈ ${frac(p)} ${plural(p, "palma da mão", "palmas da mão")}` };
  }
  if (COOK[id]) {
    const cooked = Math.round((grams * COOK[id]) / 10) * 10;
    const cups = cooked / 160;
    return { name: f.name.replace(/ \(crua?\)/, ""), qty: `${g} g crus`, hint: `≈ ${cooked} g depois de cozido · ${frac(cups)} ${plural(cups, "chávena", "chávenas")}` };
  }
  if (id === "aveia") return { name: f.name, qty: `${g} g`, hint: `≈ ${frac(grams / 10)} c. sopa` };
  if (id === "leite") { const c = grams / 200; return { name: f.name, qty: `${g} ml`, hint: `≈ ${frac(c)} ${plural(c, "copo", "copos")}` }; }
  if (id === "nozes" || id === "amendoas") return { name: f.name, qty: `${g} g`, hint: grams <= 20 ? "≈ meia mão-cheia" : "≈ uma mão-cheia" };
  if (id === "grao" || id === "feijao") { const c = grams / 160; return { name: f.name, qty: `${g} g`, hint: `escorrido · ≈ ${frac(c)} ${plural(c, "chávena", "chávenas")}` }; }
  if (LEAFY.includes(id)) { const c = grams / 30; return { name: f.name, qty: `${g} g`, hint: `≈ ${frac(c)} ${plural(c, "mão-cheia", "mãos-cheias")}` }; }
  if (VEG.includes(id)) { const c = grams / 90; return { name: f.name, qty: `${g} g`, hint: `≈ ${frac(c)} ${plural(c, "chávena", "chávenas")}` }; }
  if (f.unit) { const n = grams / f.unit.g; return { name: f.name, qty: `${g} g`, hint: `≈ ${frac(n)} ${f.unit.label}` }; }
  return { name: f.name, qty: `${g} g` };
}
