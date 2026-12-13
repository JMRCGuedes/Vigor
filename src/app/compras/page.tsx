"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { Button, Card, Eyebrow, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { foodForName, shoppingFromPlan } from "@/lib/meals";
import { addDays, norm, shortDate, today } from "@/lib/format";
import type { ShoppingItem } from "@/lib/types";

const SECTIONS = ["Talho e peixaria", "Frescos", "Laticínios e ovos", "Mercearia"];

export default function Compras() {
  const { pantry, reload } = useCore();
  const t = useToday();
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase.from("shopping_items").select("*").order("created_at");
    setItems((data ?? []) as ShoppingItem[]);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);
  if (!t) return null;
  const from = addDays(today(), 1);
  const to = addDays(today(), 7);

  async function generate() {
    const dates = Array.from({ length: 7 }, (_, i) => addDays(from, i));
    const gen = shoppingFromPlan(dates, t!.target, pantry);
    const existing = new Set(items.map((i) => norm(i.name)));
    const fresh = gen.filter((g) => !existing.has(norm(g.name)));
    if (fresh.length) await supabase.from("shopping_items").insert(fresh);
    setMsg(fresh.length ? `${fresh.length} artigos adicionados para ${shortDate(from)} a ${shortDate(to)}.` : "A lista já tem tudo o que o plano precisa.");
    load();
  }
  async function toggle(i: ShoppingItem) {
    setItems((xs) => xs.map((x) => (x.id === i.id ? { ...x, checked: !x.checked } : x)));
    await supabase.from("shopping_items").update({ checked: !i.checked }).eq("id", i.id);
  }
  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const f = foodForName(name);
    await supabase.from("shopping_items").insert({ name: name.trim(), section: f?.section ?? "Mercearia" });
    setName("");
    load();
  }
  async function bought() {
    const done = items.filter((i) => i.checked);
    if (!done.length) return;
    await supabase.from("pantry_items").insert(done.map((i) => ({ name: i.name, qty: i.qty, category: foodForName(i.name)?.cat ?? "Outros" })));
    await supabase.from("shopping_items").delete().in("id", done.map((i) => i.id));
    setMsg(`${done.length} artigos passaram para a despensa.`);
    reload(["pantry"]);
    load();
  }
  async function clearAll() {
    await supabase.from("shopping_items").delete().in("id", items.map((i) => i.id));
    load();
  }

  const checked = items.filter((i) => i.checked).length;
  return (
    <Screen
      title="Lista de compras"
      back
      footer={checked > 0 ? <Button className="w-full" onClick={bought}>Comprei {checked} — passar para a despensa</Button> : undefined}
    >
      <p className="text-sm text-muted">Gerada a partir do plano alimentar dos próximos 7 dias, já sem o que tens em casa.</p>
      <div className="flex gap-2">
        <Button variant="soft" className="flex-1" onClick={generate}><Icon name="repeat" size={18} />Gerar do plano</Button>
        {items.length > 0 && <Button variant="ghost" onClick={clearAll}>Limpar</Button>}
      </div>
      {msg && <p role="status" className="text-sm text-green">{msg}</p>}
      <form onSubmit={add} className="flex gap-2">
        <input className="min-h-[48px] flex-1 rounded-[14px] border border-line bg-white px-3.5" placeholder="Adicionar artigo…" value={name} onChange={(e) => setName(e.target.value)} aria-label="Adicionar artigo" />
        <button aria-label="Adicionar" className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-ink text-white"><Icon name="plus" /></button>
      </form>
      {SECTIONS.map((s) => {
        const list = items.filter((i) => (SECTIONS.includes(i.section) ? i.section : "Mercearia") === s);
        if (!list.length) return null;
        return (
          <section key={s}>
            <Eyebrow className="mb-2">{s}</Eyebrow>
            <Card className="!py-1">
              {list.map((i, n) => (
                <label key={i.id} className={`flex min-h-[52px] cursor-pointer items-center gap-3 ${n ? "border-t border-line" : ""}`}>
                  <input type="checkbox" className="h-5 w-5 accent-green" checked={i.checked} onChange={() => toggle(i)} />
                  <span className={`flex-1 ${i.checked ? "text-muted line-through" : "font-medium"}`}>{i.name}</span>
                  <span className="text-sm text-muted">{i.qty}</span>
                </label>
              ))}
            </Card>
          </section>
        );
      })}
    </Screen>
  );
}
