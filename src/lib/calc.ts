import type { Profile, Weight, FoodLog } from "./types";
import { addDays, daysBetween, today } from "./format";

export const ACTIVITY = {
  sedentario: { label: "Sedentário", hint: "Trabalho sentado, pouco movimento", factor: 1.2 },
  leve: { label: "Levemente ativo", hint: "Algumas caminhadas, 5–7 mil passos", factor: 1.3 },
  moderado: { label: "Moderadamente ativo", hint: "Em pé boa parte do dia, 8–10 mil passos", factor: 1.4 },
  ativo: { label: "Muito ativo", hint: "Trabalho físico, mais de 12 mil passos", factor: 1.55 },
} as const;

export const GOALS = {
  perder: { label: "Perder gordura", hint: "Défice calórico + força para manter músculo" },
  ganhar: { label: "Ganhar massa muscular", hint: "Ligeiro excedente + hipertrofia" },
  recomp: { label: "Recomposição", hint: "Manter o peso, trocar gordura por músculo" },
  condicao: { label: "Melhorar a condição física", hint: "Cardio, resistência e mobilidade" },
} as const;

export const KCAL_PER_KG = 7700;

export function age(p: Pick<Profile, "birth_year">) {
  return p.birth_year ? new Date().getFullYear() - p.birth_year : 30;
}

/** Mifflin-St Jeor */
export function bmr(p: Profile, weight: number) {
  const base = 10 * weight + 6.25 * (p.height_cm ?? 175) - 5 * age(p);
  return Math.round(p.sex === "f" ? base - 161 : base + 5);
}

/** Gasto em atividade do dia a dia (sem treino), via fator de atividade. */
export function neatFromActivity(p: Profile, weight: number) {
  return Math.round(bmr(p, weight) * (ACTIVITY[p.activity]?.factor ?? 1.3) - bmr(p, weight));
}
/** kcal aproximadas dos passos (~0,0005 kcal por passo por kg). */
export function stepsKcal(steps: number, weight: number) {
  return Math.round(steps * 0.0005 * weight);
}

/** Ajuste diário da meta em função do objetivo e do ritmo. */
export function goalAdjustment(p: Profile) {
  const perDay = Math.round(((p.pace || 0.5) * KCAL_PER_KG) / 7);
  switch (p.goal) {
    case "perder": return -Math.min(perDay, 1000);
    case "ganhar": return Math.min(perDay, 500);
    case "recomp": return -250;
    default: return 0;
  }
}

/** Média de treino por dia (kcal) a partir do nº de dias de treino. */
export function avgTrainingKcal(p: Profile, weight: number) {
  return Math.round(((p.training_days?.length ?? 3) * 300 * (weight / 80)) / 7);
}

/** TDEE pela fórmula: BMR × fator + treino médio. */
export function formulaTdee(p: Profile, weight: number) {
  return bmr(p, weight) + neatFromActivity(p, weight) + avgTrainingKcal(p, weight);
}

/** Inclinação (kg/dia) por regressão linear dos pesos nos últimos `days` dias. */
export function weightSlope(weights: Weight[], days = 28) {
  const from = addDays(today(), -days);
  const pts = weights.filter((w) => w.date >= from).map((w) => [daysBetween(from, w.date), Number(w.kg)] as const);
  if (pts.length < 3) return null;
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p[0], 0) / n;
  const my = pts.reduce((s, p) => s + p[1], 0) / n;
  const num = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
  const den = pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
  if (den === 0) return null;
  const span = pts[n - 1][0] - pts[0][0];
  if (span < 10) return null;
  return num / den;
}

/**
 * TDEE adaptativo: com ≥14 dias de registos e pesagens, TDEE observado = ingestão média − variação de peso × 7700.
 * Mistura 50/50 com a fórmula para não oscilar demasiado.
 */
export function adaptiveTdee(p: Profile, weight: number, weights: Weight[], logs: FoodLog[]) {
  const formula = formulaTdee(p, weight);
  const slope = weightSlope(weights, 21);
  const from = addDays(today(), -21);
  const byDay = new Map<string, number>();
  for (const l of logs) if (l.date >= from && l.date < today()) byDay.set(l.date, (byDay.get(l.date) ?? 0) + Number(l.kcal));
  const loggedDays = [...byDay.values()].filter((k) => k > 800);
  if (slope == null || loggedDays.length < 14) return { tdee: formula, formula, correction: 0, adaptive: false };
  const intake = loggedDays.reduce((a, b) => a + b, 0) / loggedDays.length;
  const observed = intake - slope * KCAL_PER_KG;
  const blended = Math.round(formula * 0.5 + observed * 0.5);
  const clamped = Math.max(formula - 500, Math.min(formula + 500, blended));
  return { tdee: clamped, formula, correction: clamped - formula, adaptive: true };
}

export function dailyTarget(p: Profile, tdee: number, weight: number) {
  const floor = Math.max(bmr(p, weight), p.sex === "f" ? 1200 : 1500);
  return Math.max(floor, Math.round((tdee + goalAdjustment(p)) / 10) * 10);
}

export function macroTargets(p: Profile, kcal: number, weight: number) {
  const ref = p.goal === "perder" && p.target_weight ? Math.max(p.target_weight, weight * 0.9) : weight;
  const protein = Math.round((p.goal === "condicao" ? 1.6 : 2.0) * ref);
  const fat = Math.round((kcal * 0.27) / 9);
  const carbs = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { protein, carbs, fat };
}

export function bmi(weight: number, heightCm: number) {
  const h = heightCm / 100;
  return weight / (h * h);
}
/** Deurenberg (estimativa grosseira de % de gordura a partir do IMC). */
export function bodyFat(p: Profile, weight: number) {
  if (!p.height_cm) return null;
  return 1.2 * bmi(weight, p.height_cm) + 0.23 * age(p) - (p.sex === "f" ? 5.4 : 16.2);
}

/** Data prevista para chegar ao peso alvo. */
export function forecast(p: Profile, current: number, weights: Weight[]) {
  if (!p.target_weight) return null;
  const remaining = current - p.target_weight;
  if (Math.abs(remaining) < 0.05) return { date: today(), basis: "atingido" as const, perWeek: 0 };
  const slope = weightSlope(weights, 28);
  const dir = Math.sign(remaining); // 1 = precisa de descer
  if (slope != null && -slope * dir > 0.005) {
    const days = Math.round(remaining / -slope);
    if (days < 365 * 3) return { date: addDays(today(), days), basis: "tendência" as const, perWeek: slope * 7 };
  }
  const perWeek = p.pace || 0.5;
  return { date: addDays(today(), Math.round((Math.abs(remaining) / perWeek) * 7)), basis: "ritmo" as const, perWeek: -dir * perWeek };
}

/** Data planeada (pelo ritmo) para cada peso, a partir do início. */
export function plannedDate(p: Profile, kgValue: number) {
  const start = p.start_date ?? today();
  const delta = Math.abs((p.start_weight ?? kgValue) - kgValue);
  return addDays(start, Math.round((delta / (p.pace || 0.5)) * 7));
}

export function latestWeight(p: Profile, weights: Weight[]) {
  const last = [...weights].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
  return last ? Number(last.kg) : Number(p.start_weight ?? 80);
}
