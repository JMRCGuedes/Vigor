"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useCore } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { ACTIVITY, GOALS, bmr, dailyTarget, forecast, formulaTdee, macroTargets } from "@/lib/calc";
import { EQUIPMENT } from "@/lib/training";
import { WD_LETTER, WD_SHORT, nf, shortDate, today } from "@/lib/format";
import { Button, Card, Chip, Field, Screen, inputCls } from "./ui";
import { Icon } from "./icons";

type Step = "perfil" | "objetivo" | "equipamento" | "resumo";
type Draft = Omit<Profile, "user_id" | "onboarded"> & { weight: number };

const PACES: Record<Profile["goal"], { v: number; l: string }[]> = {
  perder: [{ v: 0.25, l: "Suave" }, { v: 0.5, l: "Recomendado" }, { v: 0.75, l: "Agressivo" }],
  ganhar: [{ v: 0.15, l: "Suave" }, { v: 0.25, l: "Recomendado" }, { v: 0.4, l: "Rápido" }],
  recomp: [{ v: 0, l: "Manter" }],
  condicao: [{ v: 0, l: "Manter" }],
};

export function ProfileForm({ steps, mode }: { steps: Step[]; mode: "onboarding" | "editar" }) {
  const { session, profile, weights, reload } = useCore();
  const router = useRouter();
  const lastWeight = weights.at(-1)?.kg;
  const [d, setD] = useState<Draft>(() => ({
    name: profile?.name ?? "",
    sex: profile?.sex ?? "m",
    birth_year: profile?.birth_year ?? 1996,
    height_cm: profile?.height_cm ?? 175,
    start_weight: profile?.start_weight ?? null,
    start_date: profile?.start_date ?? today(),
    target_weight: profile?.target_weight ?? null,
    goal: profile?.goal ?? "perder",
    pace: profile?.pace ?? 0.5,
    activity: profile?.activity ?? "leve",
    equipment: profile?.equipment ?? [],
    training_days: profile?.training_days ?? [1, 2, 3, 5, 7],
    water_goal_ml: profile?.water_goal_ml ?? 2500,
    steps_goal: profile?.steps_goal ?? 10000,
    sleep_goal_min: profile?.sleep_goal_min ?? 450,
    weight: Number(lastWeight ?? profile?.start_weight ?? 80),
  }));
  const [i, setI] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const step = steps[i];
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const numInput = (k: "weight" | "target_weight" | "height_cm" | "birth_year", step = "0.1") => (
    <input className={inputCls} type="number" inputMode="decimal" step={step} value={d[k] ?? ""} onChange={(e) => set(k, e.target.value === "" ? (null as never) : Number(e.target.value))} />
  );

  const preview = useMemo(() => {
    const p = { ...d, user_id: "", onboarded: true } as Profile;
    const tdee = formulaTdee(p, d.weight);
    const target = dailyTarget(p, tdee, d.weight);
    return { bmr: bmr(p, d.weight), tdee, target, macros: macroTargets(p, target, d.weight), eta: forecast({ ...p, pace: d.pace || 0.5 }, d.weight, []) };
  }, [d]);

  async function save() {
    if (!session) return;
    setBusy(true);
    setErr(null);
    const { weight, ...rest } = d;
    const row = {
      ...rest,
      user_id: session.user.id,
      onboarded: true,
      start_weight: mode === "onboarding" || !rest.start_weight ? weight : rest.start_weight,
      start_date: mode === "onboarding" ? today() : rest.start_date,
    };
    const { error } = await supabase.from("profiles").upsert(row);
    if (error) { setErr(error.message); setBusy(false); return; }
    if (steps.includes("objetivo") && weight && weight !== Number(lastWeight)) {
      await supabase.from("weights").upsert({ date: today(), kg: weight }, { onConflict: "user_id,date" });
    }
    await reload(["profile", "weights"]);
    router.replace(mode === "onboarding" ? "/" : steps.length === 1 ? "/treino" : "/mais");
  }
  const next = () => (i < steps.length - 1 ? setI(i + 1) : save());
  const canNext = step === "perfil" ? !!d.name && !!d.height_cm && !!d.birth_year : step === "objetivo" ? !!d.weight && (!!d.target_weight || d.goal === "condicao" || d.goal === "recomp") : step === "equipamento" ? d.training_days.length > 0 : true;

  const titles: Record<Step, string> = { perfil: "Sobre ti", objetivo: "Qual é o teu objetivo?", equipamento: "Que equipamento tens em casa?", resumo: "O teu plano" };
  return (
    <Screen
      nav={false}
      back={i > 0 ? undefined : mode === "editar"}
      subtitle={steps.length > 1 ? `Passo ${i + 1} de ${steps.length}` : undefined}
      title={titles[step]}
      action={i > 0 ? <button className="min-h-[44px] px-2 text-sm font-semibold text-green" onClick={() => setI(i - 1)}>Voltar</button> : undefined}
      footer={
        <>
          {err && <p className="mb-2 text-sm text-orange">{err}</p>}
          <Button className="w-full" onClick={next} disabled={!canNext || busy}>
            {i < steps.length - 1 ? "Continuar" : mode === "onboarding" ? "Começar" : steps.length === 1 ? "Guardar e gerar plano" : "Guardar"}
          </Button>
        </>
      }
    >
      {step === "perfil" && (
        <div className="flex flex-col gap-4">
          <Field label="Como te chamas?"><input className={inputCls} value={d.name ?? ""} onChange={(e) => set("name", e.target.value)} autoComplete="given-name" /></Field>
          <div className="flex gap-2" role="radiogroup" aria-label="Sexo">
            {(["m", "f"] as const).map((s) => <Chip key={s} on={d.sex === s} onClick={() => set("sex", s)}>{s === "m" ? "Homem" : "Mulher"}</Chip>)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Altura (cm)">{numInput("height_cm", "1")}</Field>
            <Field label="Ano de nascimento">{numInput("birth_year", "1")}</Field>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-muted">Nível de atividade fora do treino</span>
            {(Object.keys(ACTIVITY) as Profile["activity"][]).map((a) => (
              <button key={a} onClick={() => set("activity", a)} aria-pressed={d.activity === a} className={`rounded-2xl border p-3.5 text-left ${d.activity === a ? "border-green bg-green-soft" : "border-line bg-white"}`}>
                <div className="font-semibold">{ACTIVITY[a].label}</div>
                <div className="text-[13px] text-muted">{ACTIVITY[a].hint}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === "objetivo" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            {(Object.keys(GOALS) as Profile["goal"][]).map((g) => (
              <button key={g} onClick={() => { set("goal", g); set("pace", PACES[g][Math.min(1, PACES[g].length - 1)].v); }} aria-pressed={d.goal === g} className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left ${d.goal === g ? "border-green bg-green-soft" : "border-line bg-white"}`}>
                <div className="flex-1"><div className="font-semibold">{GOALS[g].label}</div><div className="text-[13px] text-muted">{GOALS[g].hint}</div></div>
                {d.goal === g && <Icon name="check" color="#1E6B4A" />}
              </button>
            ))}
          </div>
          {PACES[d.goal].length > 1 && (
            <Card>
              <div className="flex justify-between"><span className="text-[13px] text-muted">Ritmo</span><span className="font-semibold">{d.goal === "perder" ? "−" : "+"}{nf(d.pace, 2)} kg/semana</span></div>
              <div className="mt-3 flex gap-2">{PACES[d.goal].map((p) => <Chip key={p.v} on={d.pace === p.v} onClick={() => set("pace", p.v)}>{p.l}</Chip>)}</div>
            </Card>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Peso atual (kg)">{numInput("weight")}</Field>
            <Field label="Peso alvo (kg)">{numInput("target_weight")}</Field>
          </div>
        </div>
      )}

      {step === "equipamento" && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted">O plano de treino usa só o que marcares. Podes mudar quando quiseres.</p>
          <div className="grid grid-cols-2 gap-2">
            {EQUIPMENT.map((e) => {
              const on = d.equipment.includes(e.id);
              return (
                <button key={e.id} aria-pressed={on} onClick={() => set("equipment", on ? d.equipment.filter((x) => x !== e.id) : [...d.equipment, e.id])} className={`flex min-h-[64px] flex-col items-start justify-center rounded-2xl border p-3 text-left ${on ? "border-green bg-green-soft" : "border-line bg-white"}`}>
                  <span className="text-sm font-semibold">{e.name}</span>
                  {e.hint && <span className="text-xs text-muted">{e.hint}</span>}
                </button>
              );
            })}
            <button aria-pressed={d.equipment.length === 0} onClick={() => set("equipment", [])} className={`col-span-2 flex min-h-[56px] items-center gap-2 rounded-2xl border p-3 text-left ${d.equipment.length === 0 ? "border-green bg-green-soft" : "border-line bg-white"}`}>
              <span className="text-sm font-semibold">Nenhum</span><span className="text-xs text-muted">Só peso corporal</span>
            </button>
          </div>
          <Card>
            <div className="flex justify-between"><span className="font-semibold">Dias de treino por semana</span><span className="font-display text-lg font-bold">{d.training_days.length}</span></div>
            <div className="mt-3 flex justify-between gap-1">
              {[1, 2, 3, 4, 5, 6, 7].map((w) => {
                const on = d.training_days.includes(w);
                return (
                  <button key={w} aria-label={WD_SHORT[w]} aria-pressed={on} onClick={() => set("training_days", on ? d.training_days.filter((x) => x !== w) : [...d.training_days, w].sort())} className={`h-11 w-11 rounded-full text-sm font-bold ${on ? "bg-green text-white" : "bg-bg text-muted"}`}>
                    {WD_LETTER[w]}
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {step === "resumo" && (
        <div className="flex flex-col gap-3.5">
          <Card>
            <div className="text-[13px] text-muted">Meta diária</div>
            <div className="font-display text-4xl font-bold">{nf(preview.target)} <span className="text-lg text-muted">kcal</span></div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[["Proteína", preview.macros.protein, "#1E6B4A"], ["Hidratos", preview.macros.carbs, "#2A5DA3"], ["Gordura", preview.macros.fat, "#B4501A"]].map(([l, v, c]) => (
                <div key={l as string} className="rounded-xl bg-bg p-2"><div className="text-xs text-muted">{l}</div><div className="font-bold" style={{ color: c as string }}>{v as number} g</div></div>
              ))}
            </div>
          </Card>
          <Card className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between"><span className="text-muted">Metabolismo basal (BMR)</span><b>{nf(preview.bmr)} kcal</b></div>
            <div className="flex justify-between"><span className="text-muted">Gasto diário estimado (TDEE)</span><b>{nf(preview.tdee)} kcal</b></div>
            {preview.eta && d.target_weight && (
              <div className="flex justify-between"><span className="text-muted">Chegas aos {nf(d.target_weight, 1)} kg por volta de</span><b>{shortDate(preview.eta.date, true)}</b></div>
            )}
          </Card>
          <p className="text-sm text-muted">A meta vai-se ajustando sozinha: depois de 2–3 semanas de pesagens e registos, a app corrige o TDEE com base no teu peso real.</p>
        </div>
      )}
    </Screen>
  );
}
