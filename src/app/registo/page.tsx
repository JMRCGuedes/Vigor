"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCore } from "@/lib/store";
import { useQueryParam } from "@/lib/useQuery";
import { Button, Chip, Eyebrow, Field, Screen, Sheet, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { BarcodeScanner } from "@/components/barcode";
import { FOODS, macrosFor } from "@/lib/foods";
import { RECIPES, recipeMacros } from "@/lib/recipes";
import { SLOTS, currentSlot } from "@/lib/meals";
import { addDays, nf, norm, today } from "@/lib/format";
import { offBarcode, offSearch } from "@/lib/off";
import { logRecipe } from "@/lib/log";

type Pick = { name: string; kcal: number; p: number; c: number; f: number; unit?: { label: string; g: number }; serving?: number };

export default function RegistoPage() {
  const meal = useQueryParam("meal");
  const d = useQueryParam("d");
  if (meal === undefined || d === undefined) return null;
  return <Registo initialMeal={meal ?? currentSlot()} date={d ?? today()} />;
}

function Registo({ initialMeal, date }: { initialMeal: string; date: string }) {
  const { logs, reload } = useCore();
  const router = useRouter();
  const [meal, setMeal] = useState(initialMeal);
  const [q, setQ] = useState("");
  const [remote, setRemote] = useState<Pick[]>([]);
  const [searching, setSearching] = useState(false);
  const [pick, setPick] = useState<Pick | null>(null);
  const [grams, setGrams] = useState(100);
  const [scan, setScan] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [manual, setManual] = useState(false);
  const [man, setMan] = useState({ name: "", kcal: "", p: "", c: "", f: "" });

  const local = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    return FOODS.filter((f) => !f.basic && [f.name, ...(f.aliases ?? [])].some((a) => norm(a).includes(n))).slice(0, 8);
  }, [q]);
  const recipes = useMemo(() => (norm(q).length < 2 ? [] : RECIPES.filter((r) => norm(r.name).includes(norm(q))).slice(0, 4)), [q]);

  const frequent = useMemo(() => {
    const m = new Map<string, { n: number; l: (typeof logs)[number] }>();
    for (const l of logs) { const k = l.name + "|" + l.amount; const e = m.get(k); m.set(k, { n: (e?.n ?? 0) + 1, l }); }
    return [...m.values()].sort((a, b) => b.n - a.n).slice(0, 8).map((x) => x.l);
  }, [logs]);
  const yesterday = logs.filter((l) => l.date === addDays(date, -1) && l.meal === meal);

  useEffect(() => {
    if (norm(q).length < 3) return;
    const id = setTimeout(async () => {
      setSearching(true);
      try { setRemote(await offSearch(q)); } catch { setRemote([]); }
      setSearching(false);
    }, 600);
    return () => clearTimeout(id);
  }, [q]);

  const choose = (p: Pick) => { setPick(p); setGrams(p.serving ?? p.unit?.g ?? 100); };
  const onCode = useCallback(async (code: string) => {
    setScan(false);
    setMsg("A procurar…");
    const f = await offBarcode(code).catch(() => null);
    if (f) { setMsg(null); choose(f); } else setMsg("Produto não encontrado no Open Food Facts. Usa \"Introduzir à mão\".");
  }, []);

  async function insert(row: { name: string; amount: string; kcal: number; protein: number; carbs: number; fat: number }) {
    await supabase.from("food_logs").insert({ date, meal, ...row, kcal: Math.round(row.kcal), protein: Math.round(row.protein), carbs: Math.round(row.carbs), fat: Math.round(row.fat) });
    await reload(["logs"]);
  }
  async function addPick() {
    if (!pick) return;
    const m = macrosFor(pick, grams);
    await insert({ name: pick.name, amount: pick.unit && grams % pick.unit.g === 0 ? `${grams / pick.unit.g} ${pick.unit.label}` : `${grams} g`, ...m });
    setPick(null);
    router.back();
  }
  async function repeatYesterday() {
    for (const l of yesterday) await supabase.from("food_logs").insert({ date, meal, name: l.name, amount: l.amount, kcal: l.kcal, protein: l.protein, carbs: l.carbs, fat: l.fat });
    await reload(["logs"]);
    router.back();
  }

  const preview = pick ? macrosFor(pick, grams) : null;
  return (
    <Screen title="Registar refeição" back>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
        {SLOTS.map((s) => <Chip key={s.id} on={meal === s.id} onClick={() => setMeal(s.id)}>{s.label}</Chip>)}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"><Icon name="search" size={18} color="#58635C" /></span>
        <input className={`${inputCls} pl-10`} placeholder="Pesquisar alimento ou receita" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Pesquisar alimento ou receita" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button onClick={() => setScan(true)} className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-white text-xs font-semibold"><Icon name="barcode" color="#1E6B4A" />Código de barras</button>
        <button onClick={repeatYesterday} disabled={!yesterday.length} className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-white text-xs font-semibold disabled:opacity-40"><Icon name="repeat" color="#1E6B4A" />Repetir ontem</button>
        <button onClick={() => setManual(true)} className="flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-white text-xs font-semibold"><Icon name="plus" color="#1E6B4A" />Introduzir à mão</button>
      </div>
      {msg && <p className="text-sm text-orange">{msg}</p>}

      {norm(q).length >= 2 ? (
        <div className="flex flex-col">
          {recipes.map((r) => {
            const m = recipeMacros(r);
            return (
              <button key={r.id} className="flex min-h-[56px] items-center gap-3 border-b border-line text-left" onClick={async () => { await logRecipe(date, meal, r, 1); await reload(["logs"]); router.back(); }}>
                <span className="flex-1"><span className="font-semibold">{r.name}</span><br /><span className="text-[13px] text-muted">Receita · 1 dose</span></span>
                <span className="text-sm text-muted">{nf(m.kcal)} kcal</span>
              </button>
            );
          })}
          {[...local, ...remote].map((f, i) => (
            <button key={i} className="flex min-h-[56px] items-center gap-3 border-b border-line text-left" onClick={() => choose(f)}>
              <span className="flex-1"><span className="font-semibold">{f.name}</span><br /><span className="text-[13px] text-muted">por 100 g</span></span>
              <span className="text-sm text-muted">{nf(f.kcal)} kcal</span>
            </button>
          ))}
          {searching && <p className="py-3 text-sm text-muted">A pesquisar no Open Food Facts…</p>}
        </div>
      ) : (
        <>
          <Eyebrow className="pt-1">Frequentes</Eyebrow>
          {frequent.length === 0 && <p className="text-sm text-muted">Os alimentos que registares mais vezes aparecem aqui.</p>}
          <div className="flex flex-col">
            {frequent.map((l) => (
              <div key={l.id} className="flex min-h-[56px] items-center gap-3 border-b border-line">
                <span className="flex-1"><span className="font-semibold">{l.name}</span><br /><span className="text-[13px] text-muted">{l.amount}</span></span>
                <span className="text-sm text-muted">{nf(Number(l.kcal))} kcal</span>
                <button aria-label={`Adicionar ${l.name}`} onClick={async () => { await insert({ name: l.name, amount: l.amount ?? "", kcal: l.kcal, protein: l.protein, carbs: l.carbs, fat: l.fat }); router.back(); }} className="flex h-10 w-10 items-center justify-center rounded-full bg-green-soft text-green"><Icon name="plus" size={18} /></button>
              </div>
            ))}
          </div>
        </>
      )}

      <Sheet open={!!pick} onClose={() => setPick(null)} title={pick?.name ?? ""}>
        {pick && preview && (
          <div className="flex flex-col gap-4">
            <Field label="Quantidade (g)">
              <input className={inputCls} type="number" inputMode="decimal" value={grams} onChange={(e) => setGrams(Number(e.target.value))} />
            </Field>
            {pick.unit && (
              <div className="flex gap-2">{[1, 2, 3].map((n) => <Chip key={n} on={grams === n * pick.unit!.g} onClick={() => setGrams(n * pick.unit!.g)}>{n} {pick.unit!.label}</Chip>)}</div>
            )}
            <div className="grid grid-cols-4 gap-2 text-center">
              {[["kcal", preview.kcal], ["Prot.", preview.protein], ["Hidr.", preview.carbs], ["Gord.", preview.fat]].map(([l, v]) => (
                <div key={l as string} className="rounded-xl bg-bg p-2"><div className="font-bold">{nf(v as number)}</div><div className="text-xs text-muted">{l}</div></div>
              ))}
            </div>
            <Button onClick={addPick}>Adicionar</Button>
          </div>
        )}
      </Sheet>
      <Sheet open={scan} onClose={() => setScan(false)} title="Código de barras">{scan && <BarcodeScanner onCode={onCode} />}</Sheet>
      <Sheet open={manual} onClose={() => setManual(false)} title="Introduzir à mão">
        <form className="flex flex-col gap-3" onSubmit={async (e) => { e.preventDefault(); await insert({ name: man.name, amount: "1 porção", kcal: Number(man.kcal), protein: Number(man.p || 0), carbs: Number(man.c || 0), fat: Number(man.f || 0) }); router.back(); }}>
          <Field label="O que comeste?"><input required className={inputCls} value={man.name} onChange={(e) => setMan({ ...man, name: e.target.value })} /></Field>
          <div className="grid grid-cols-4 gap-2">
            {(["kcal", "p", "c", "f"] as const).map((k) => (
              <Field key={k} label={{ kcal: "kcal", p: "Prot. g", c: "Hidr. g", f: "Gord. g" }[k]}>
                <input required={k === "kcal"} className={inputCls} type="number" inputMode="decimal" value={man[k]} onChange={(e) => setMan({ ...man, [k]: e.target.value })} />
              </Field>
            ))}
          </div>
          <Button type="submit">Adicionar</Button>
        </form>
      </Sheet>
    </Screen>
  );
}
