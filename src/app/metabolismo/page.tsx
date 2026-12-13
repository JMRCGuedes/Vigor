"use client";
import { useCore, useToday } from "@/lib/store";
import { Card, Eyebrow, Screen } from "@/components/ui";
import { ACTIVITY, KCAL_PER_KG, avgTrainingKcal, bmr, goalAdjustment, stepsKcal } from "@/lib/calc";
import { WD_LETTER, addDays, nf, today, weekday } from "@/lib/format";

export default function Metabolismo() {
  const { profile, logs, stats, workouts } = useCore();
  const t = useToday();
  if (!profile || !t) return null;
  const { tdeeInfo } = t;
  const b = bmr(profile, t.weight);
  const training = avgTrainingKcal(profile, t.weight);
  const tef = Math.round(t.target * 0.1);
  const neat = Math.max(0, tdeeInfo.tdee - b - training - tef);
  const parts = [
    { l: "Metabolismo basal", v: b, c: "#1E6B4A" },
    { l: "Dia a dia (NEAT)", v: neat, c: "#2A5DA3" },
    { l: "Treino (média)", v: training, c: "#B4501A" },
    { l: "Digestão (TEF)", v: tef, c: "#8A9A90" },
  ];
  const total = parts.reduce((s, p) => s + p.v, 0);
  const adj = goalAdjustment(profile);

  const days = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const week = days.map((d) => {
    const intake = logs.filter((l) => l.date === d).reduce((s, l) => s + Number(l.kcal), 0);
    const st = stats.find((s) => s.date === d);
    const tr = workouts.filter((w) => w.date === d && !w.skipped).reduce((s, w) => s + (w.kcal ?? 0), 0);
    const burned = intake > 0 || st ? b + stepsKcal(st?.steps ?? 0, t.weight) + tr + Math.round(intake * 0.1) : 0;
    return { d, intake, burned };
  });
  const logged = week.filter((w) => w.intake > 0);
  const balance = logged.reduce((s, w) => s + w.intake - w.burned, 0);
  const max = Math.max(1, ...week.flatMap((w) => [w.intake, w.burned]));

  return (
    <Screen title="Metabolismo" back>
      <Card>
        <div className="text-[13px] text-muted">Gasto diário estimado (TDEE)</div>
        <div className="font-display text-[40px] font-bold leading-tight">{nf(total)} <span className="text-lg text-muted">kcal</span></div>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full">
          {parts.map((p) => <div key={p.l} style={{ width: `${(p.v / total) * 100}%`, background: p.c }} />)}
        </div>
        <ul className="mt-3 flex flex-col gap-1.5 text-sm">
          {parts.map((p) => (
            <li key={p.l} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: p.c }} /><span className="flex-1 text-muted">{p.l}</span><b>{nf(p.v)}</b></li>
          ))}
        </ul>
      </Card>

      <div className="flex gap-2.5">
        <Card className="flex-1">
          <div className="text-xs text-muted">BMR</div>
          <div className="font-display text-2xl font-bold">{nf(b)}</div>
          <div className="text-xs text-muted">kcal em repouso</div>
        </Card>
        <Card className="flex-1">
          <div className="text-xs text-muted">Meta diária</div>
          <div className="font-display text-2xl font-bold text-green">{nf(t.target)}</div>
          <div className="text-xs text-muted">{adj < 0 ? `défice de ${nf(-adj)}` : adj > 0 ? `excedente de ${nf(adj)}` : "manutenção"}</div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between">
          <Eyebrow>Calorias esta semana</Eyebrow>
          <div className="flex gap-3 text-xs"><span className="text-green">● Ingeridas</span><span className="text-orange">● Gastas</span></div>
        </div>
        <div className="mt-4 flex h-[130px] items-end justify-between gap-2" role="img" aria-label="Gráfico de calorias ingeridas e gastas nos últimos 7 dias">
          {week.map((w) => (
            <div key={w.d} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex h-[108px] items-end gap-[3px]">
                <div className="w-[9px] rounded-t bg-green" style={{ height: `${(w.intake / max) * 100}%` }} />
                <div className="w-[9px] rounded-t bg-orange" style={{ height: `${(w.burned / max) * 100}%` }} />
              </div>
              <div className={`text-xs ${w.d === today() ? "font-bold text-ink" : "text-muted"}`}>{WD_LETTER[weekday(w.d)]}</div>
            </div>
          ))}
        </div>
      </Card>

      <div className="flex gap-2.5">
        <Card className="flex-1">
          <div className={`font-display text-2xl font-bold ${balance <= 0 ? "text-green" : "text-orange"}`}>{logged.length ? `${balance <= 0 ? "−" : "+"}${nf(Math.abs(balance))}` : "—"}</div>
          <div className="text-xs text-muted">Balanço ({logged.length} dias registados)</div>
        </Card>
        <Card className="flex-1">
          <div className="font-display text-2xl font-bold">{logged.length ? `≈ ${balance <= 0 ? "−" : "+"}${nf(Math.abs(balance) / KCAL_PER_KG, 2)} kg` : "—"}</div>
          <div className="text-xs text-muted">Equivalente em gordura</div>
        </Card>
      </div>

      <div className="rounded-[20px] bg-green-soft p-4 text-sm leading-relaxed text-ink">
        <b>TDEE adaptativo.</b>{" "}
        {tdeeInfo.adaptive
          ? `Começou pela fórmula Mifflin-St Jeor (${ACTIVITY[profile.activity].label.toLowerCase()}) e foi ajustado ao teu peso real e às calorias registadas nas últimas 3 semanas: correção de ${tdeeInfo.correction >= 0 ? "+" : "−"}${nf(Math.abs(tdeeInfo.correction))} kcal.`
          : "Por agora usa a fórmula Mifflin-St Jeor. Com 14 dias de refeições registadas e pesagens regulares, passa a corrigir-se com base no teu peso real."}
      </div>
    </Screen>
  );
}
