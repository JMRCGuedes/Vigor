"use client";
import { useCallback, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCore } from "@/lib/store";
import { Button, Card, Eyebrow, Field, Screen, Sheet, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { BarcodeScanner } from "@/components/barcode";
import { FOODS } from "@/lib/foods";
import { foodForName } from "@/lib/meals";
import { daysBetween, today } from "@/lib/format";
import { offBarcode } from "@/lib/off";
import type { PantryItem } from "@/lib/types";

const CATS = ["Proteína", "Hidratos", "Legumes e fruta", "Laticínios", "Gorduras e frutos secos", "Outros"];
type Draft = Partial<PantryItem>;

export default function Despensa() {
  const { pantry, reload } = useCore();
  const [edit, setEdit] = useState<Draft | null>(null);
  const [scan, setScan] = useState(false);

  async function save() {
    if (!edit?.name) return;
    const cat = edit.category || foodForName(edit.name)?.cat || "Outros";
    const row = { name: edit.name.trim(), qty: edit.qty || null, expires_on: edit.expires_on || null, category: cat };
    if (edit.id) await supabase.from("pantry_items").update(row).eq("id", edit.id);
    else await supabase.from("pantry_items").insert(row);
    setEdit(null);
    reload(["pantry"]);
  }
  async function remove(id: number) {
    await supabase.from("pantry_items").delete().eq("id", id);
    setEdit(null);
    reload(["pantry"]);
  }
  const onCode = useCallback(async (code: string) => {
    setScan(false);
    const f = await offBarcode(code).catch(() => null);
    setEdit({ name: f?.name ?? "", qty: "" });
  }, []);

  const groups = CATS.map((c) => ({ c, items: pantry.filter((p) => (CATS.includes(p.category) ? p.category : "Outros") === c) })).filter((g) => g.items.length);
  return (
    <Screen
      title="O que tenho em casa"
      back
      footer={<Button className="w-full" href="/receitas" disabled={!pantry.length}>Sugerir refeição com isto</Button>}
    >
      <div className="grid grid-cols-2 gap-2">
        <Button variant="soft" onClick={() => setEdit({ name: "", qty: "" })}><Icon name="plus" size={18} />Adicionar</Button>
        <Button variant="ghost" onClick={() => setScan(true)}><Icon name="barcode" size={18} />Código de barras</Button>
      </div>
      {pantry.length === 0 && <p className="text-sm text-muted">Adiciona o que tens no frigorífico e na despensa. As sugestões de receitas e a lista de compras passam a contar com isso.</p>}
      {groups.map((g) => (
        <section key={g.c}>
          <Eyebrow className="mb-2">{g.c}</Eyebrow>
          <Card className="!py-1">
            {g.items.map((p, i) => {
              const left = p.expires_on ? daysBetween(today(), p.expires_on) : null;
              return (
                <button key={p.id} onClick={() => setEdit(p)} className={`flex min-h-[56px] w-full items-center gap-3 text-left ${i ? "border-t border-line" : ""}`}>
                  <span className="flex-1">
                    <span className="font-semibold">{p.name}</span>
                    {left != null && left <= 3 && <span className={`block text-xs font-semibold ${left < 0 ? "text-orange" : "text-orange"}`}>{left < 0 ? "Fora de prazo" : left === 0 ? "Acaba hoje" : `Acaba em ${left} dia${left > 1 ? "s" : ""}`}</span>}
                  </span>
                  <span className="text-sm text-muted">{p.qty}</span>
                </button>
              );
            })}
          </Card>
        </section>
      ))}

      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar" : "Adicionar à despensa"}>
        {edit && (
          <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <Field label="Alimento">
              <input required list="foods" className={inputCls} value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="Peito de frango" />
              <datalist id="foods">{FOODS.filter((f) => !f.basic).map((f) => <option key={f.id} value={f.name} />)}</datalist>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Quantidade"><input className={inputCls} value={edit.qty ?? ""} onChange={(e) => setEdit({ ...edit, qty: e.target.value })} placeholder="500 g" /></Field>
              <Field label="Validade"><input type="date" className={inputCls} value={edit.expires_on ?? ""} onChange={(e) => setEdit({ ...edit, expires_on: e.target.value })} /></Field>
            </div>
            <Button type="submit">Guardar</Button>
            {edit.id && <Button variant="ghost" onClick={() => remove(edit.id!)}>Acabou / remover</Button>}
          </form>
        )}
      </Sheet>
      <Sheet open={scan} onClose={() => setScan(false)} title="Código de barras">{scan && <BarcodeScanner onCode={onCode} />}</Sheet>
    </Screen>
  );
}
