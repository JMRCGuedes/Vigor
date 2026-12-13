"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCore, useToday } from "@/lib/store";
import { Button, Card, Chip, Eyebrow, Field, Screen, Sheet, inputCls } from "@/components/ui";
import { Icon } from "@/components/icons";
import { WeightChart } from "@/components/weight-chart";
import { bmi, bodyFat, weightSlope } from "@/lib/calc";
import { nf, shortDate, today } from "@/lib/format";
import type { Measurement } from "@/lib/types";

type Tab = "peso" | "medidas" | "fotos";
const MEAS: { k: keyof Omit<Measurement, "id" | "date">; l: string }[] = [
  { k: "waist", l: "Cintura" }, { k: "chest", l: "Peito" }, { k: "arm", l: "Braço" }, { k: "hip", l: "Anca" }, { k: "thigh", l: "Coxa" },
];

export default function Progresso() {
  const { profile, weights, session, reload } = useCore();
  const t = useToday();
  const [tab, setTab] = useState<Tab>("peso");
  const [weighSheet, setWeighSheet] = useState(false);
  const [kgInput, setKgInput] = useState("");
  const [meas, setMeas] = useState<Measurement[]>([]);
  const [measSheet, setMeasSheet] = useState(false);
  const [measDraft, setMeasDraft] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<{ id: number; date: string; path: string; url?: string }[]>([]);
  const [uploading, setUploading] = useState(false);

  const loadMeas = useCallback(async () => {
    const { data } = await supabase.from("measurements").select("*").order("date");
    setMeas((data ?? []) as Measurement[]);
  }, []);
  const loadPhotos = useCallback(async () => {
    const { data } = await supabase.from("progress_photos").select("*").order("date");
    const rows = (data ?? []) as { id: number; date: string; path: string }[];
    if (!rows.length) return setPhotos([]);
    const { data: urls } = await supabase.storage.from("progress").createSignedUrls(rows.map((r) => r.path), 3600);
    setPhotos(rows.map((r, i) => ({ ...r, url: urls?.[i]?.signedUrl ?? undefined })));
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { loadMeas(); loadPhotos(); }, [loadMeas, loadPhotos]);
  if (!profile || !t) return null;

  const start = Number(profile.start_weight ?? t.weight);
  const delta = t.weight - start;
  const slope = weightSlope(weights, 28);
  const b = profile.height_cm ? bmi(t.weight, profile.height_cm) : null;
  const bf = bodyFat(profile, t.weight);

  async function saveWeight() {
    const v = Number(kgInput.replace(",", "."));
    if (!v) return;
    await supabase.from("weights").upsert({ date: today(), kg: v }, { onConflict: "user_id,date" });
    setWeighSheet(false);
    reload(["weights"]);
  }
  async function saveMeas() {
    const row: Record<string, number | string | null> = { date: today() };
    for (const m of MEAS) row[m.k] = measDraft[m.k] ? Number(measDraft[m.k].replace(",", ".")) : null;
    await supabase.from("measurements").upsert(row, { onConflict: "user_id,date" });
    setMeasSheet(false);
    loadMeas();
  }
  async function upload(file: File) {
    if (!session) return;
    setUploading(true);
    const path = `${session.user.id}/${today()}-${Date.now()}.${file.name.split(".").pop() || "jpg"}`;
    const { error } = await supabase.storage.from("progress").upload(path, file, { contentType: file.type });
    if (!error) await supabase.from("progress_photos").insert({ date: today(), path });
    setUploading(false);
    loadPhotos();
  }
  async function removePhoto(p: { id: number; path: string }) {
    await supabase.storage.from("progress").remove([p.path]);
    await supabase.from("progress_photos").delete().eq("id", p.id);
    loadPhotos();
  }

  const firstMeas = meas[0];
  const lastMeas = meas.at(-1);
  return (
    <Screen
      title="Progresso"
      action={<Link href="/objetivos" className="min-h-[44px] content-center text-sm font-semibold text-green">Objetivos</Link>}
    >
      <div className="flex gap-2" role="tablist">
        {(["peso", "medidas", "fotos"] as Tab[]).map((x) => <Chip key={x} on={tab === x} onClick={() => setTab(x)}>{x[0].toUpperCase() + x.slice(1)}</Chip>)}
      </div>

      {tab === "peso" && (
        <>
          <Card>
            <div className="text-[13px] text-muted">Peso atual</div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[40px] font-bold">{nf(t.weight, 1)}</span><span className="text-muted">kg</span>
              <span className={`ml-auto rounded-full px-2.5 py-1 text-sm font-semibold ${delta <= 0 ? "bg-green-soft text-green" : "bg-orange-soft text-orange"}`}>{Math.abs(delta) < 0.05 ? "" : delta < 0 ? "−" : "+"}{nf(Math.abs(delta), 1)} kg desde o início</span>
            </div>
            <div className="mt-2"><WeightChart weights={weights} target={profile.target_weight} /></div>
          </Card>
          <div className="flex gap-2.5">
            <Card className="flex-1 !p-3.5"><div className="font-display text-xl font-bold">{slope == null ? "—" : `${slope <= 0 ? "−" : "+"}${nf(Math.abs(slope * 7), 2)}`}</div><div className="text-xs text-muted">kg/semana (média)</div></Card>
            <Card className="flex-1 !p-3.5"><div className="font-display text-xl font-bold">{b ? nf(b, 1) : "—"}</div><div className="text-xs text-muted">IMC</div></Card>
            <Card className="flex-1 !p-3.5"><div className="font-display text-xl font-bold">{bf ? `${nf(bf)}%` : "—"}</div><div className="text-xs text-muted">Gordura est.</div></Card>
          </div>
          <Eyebrow className="pt-1">Últimas pesagens</Eyebrow>
          <Card className="!py-1">
            {[...weights].reverse().slice(0, 8).map((w, i) => (
              <div key={w.id} className={`flex min-h-[44px] items-center justify-between text-sm ${i ? "border-t border-line" : ""}`}>
                <span className="text-muted">{w.date === today() ? "Hoje" : shortDate(w.date)}</span><b>{nf(Number(w.kg), 1)} kg</b>
              </div>
            ))}
          </Card>
          <Button onClick={() => { setKgInput(String(t.weight).replace(".", ",")); setWeighSheet(true); }}><Icon name="scale" size={18} />Registar peso de hoje</Button>
        </>
      )}

      {tab === "medidas" && (
        <>
          {lastMeas ? (
            <Card className="!py-1">
              {MEAS.filter((m) => lastMeas[m.k] != null).map((m, i) => {
                const d = firstMeas && firstMeas[m.k] != null ? Number(lastMeas[m.k]) - Number(firstMeas[m.k]) : 0;
                return (
                  <div key={m.k} className={`flex min-h-[52px] items-center gap-3 ${i ? "border-t border-line" : ""}`}>
                    <span className="flex-1 font-medium">{m.l}</span>
                    <b>{nf(Number(lastMeas[m.k]), 1)} cm</b>
                    <span className={`w-12 text-right text-sm font-semibold ${d < 0 ? "text-green" : d > 0 ? "text-orange" : "text-muted"}`}>{d === 0 ? "0" : `${d < 0 ? "−" : "+"}${nf(Math.abs(d), 1)}`}</span>
                  </div>
                );
              })}
            </Card>
          ) : <p className="text-sm text-muted">Mede-te de 2 em 2 semanas, de manhã, sempre no mesmo sítio. A cintura costuma descer mesmo quando o peso estagna.</p>}
          {lastMeas && <p className="text-xs text-muted">Última medição: {shortDate(lastMeas.date, true)}{firstMeas && firstMeas !== lastMeas ? ` · comparado com ${shortDate(firstMeas.date)}` : ""}</p>}
          <Button onClick={() => { setMeasDraft(Object.fromEntries(MEAS.map((m) => [m.k, lastMeas?.[m.k] != null ? String(lastMeas[m.k]) : ""]))); setMeasSheet(true); }}>Registar medidas</Button>
        </>
      )}

      {tab === "fotos" && (
        <>
          <p className="text-sm text-muted">As fotos ficam privadas, só na tua conta. Tira-as com a mesma luz e pose de 2 em 2 semanas.</p>
          <div className="grid grid-cols-3 gap-2">
            {photos.map((p) => (
              <figure key={p.id} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.url && <img src={p.url} alt={`Foto de progresso de ${shortDate(p.date)}`} className="aspect-[3/4] w-full rounded-xl object-cover" />}
                <figcaption className="mt-1 text-center text-xs text-muted">{p.date === today() ? "Hoje" : shortDate(p.date)}</figcaption>
                <button aria-label="Apagar foto" onClick={() => removePhoto(p)} className="absolute top-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white"><Icon name="x" size={14} /></button>
              </figure>
            ))}
          </div>
          <label className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-green text-[15px] font-semibold text-white">
            <Icon name="camera" size={18} />{uploading ? "A enviar…" : "Adicionar foto"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
        </>
      )}

      <Sheet open={weighSheet} onClose={() => setWeighSheet(false)} title="Peso de hoje">
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); saveWeight(); }}>
          <Field label="Peso (kg)" hint="De manhã, em jejum, depois da casa de banho."><input autoFocus className={`${inputCls} text-2xl font-bold`} inputMode="decimal" value={kgInput} onChange={(e) => setKgInput(e.target.value)} /></Field>
          <Button type="submit">Guardar</Button>
        </form>
      </Sheet>
      <Sheet open={measSheet} onClose={() => setMeasSheet(false)} title="Medidas de hoje (cm)">
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); saveMeas(); }}>
          <div className="grid grid-cols-2 gap-2">
            {MEAS.map((m) => <Field key={m.k} label={m.l}><input className={inputCls} inputMode="decimal" value={measDraft[m.k] ?? ""} onChange={(e) => setMeasDraft({ ...measDraft, [m.k]: e.target.value })} /></Field>)}
          </div>
          <Button type="submit">Guardar</Button>
        </form>
      </Sheet>
    </Screen>
  );
}
