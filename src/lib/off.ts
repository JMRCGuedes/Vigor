// Open Food Facts (gratuito, sem chave): pesquisa e código de barras.
export type OffFood = { id: string; name: string; kcal: number; p: number; c: number; f: number; serving?: number };

type OffProduct = { code?: string; product_name?: string; product_name_pt?: string; brands?: string; serving_quantity?: number | string; nutriments?: Record<string, number> };
function toFood(p: OffProduct): OffFood | null {
  const n = p.nutriments ?? {};
  const kcal = n["energy-kcal_100g"] ?? (n["energy_100g"] ? n["energy_100g"] / 4.184 : undefined);
  const name = p.product_name_pt || p.product_name;
  if (!name || kcal == null) return null;
  return {
    id: `off:${p.code ?? name}`,
    name: p.brands ? `${name} (${p.brands.split(",")[0]})` : name,
    kcal: Math.round(kcal), p: n["proteins_100g"] ?? 0, c: n["carbohydrates_100g"] ?? 0, f: n["fat_100g"] ?? 0,
    serving: p.serving_quantity ? Number(p.serving_quantity) : undefined,
  };
}
const FIELDS = "code,product_name,product_name_pt,brands,nutriments,serving_quantity";

export async function offBarcode(code: string) {
  const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`);
  if (!r.ok) return null;
  const j = await r.json();
  return j.status === 1 ? toFood(j.product) : null;
}

export async function offSearch(q: string) {
  const r = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=12&fields=${FIELDS}&lc=pt&cc=pt`);
  if (!r.ok) return [];
  const j = await r.json();
  return ((j.products ?? []) as OffProduct[]).map(toFood).filter(Boolean) as OffFood[];
}
