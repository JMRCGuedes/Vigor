export const EQUIPMENT = [
  { id: "halteres", name: "Halteres", hint: "ajustáveis ou fixos" },
  { id: "kettlebell", name: "Kettlebell", hint: "" },
  { id: "banco", name: "Banco", hint: "plano ou inclinável" },
  { id: "bandas", name: "Bandas elásticas", hint: "" },
  { id: "barra_elevacoes", name: "Barra de elevações", hint: "de porta" },
  { id: "tapete", name: "Tapete", hint: "" },
  { id: "corda", name: "Corda de saltar", hint: "" },
  { id: "bicicleta", name: "Bicicleta estática", hint: "" },
  { id: "passadeira", name: "Passadeira", hint: "" },
  { id: "barra_discos", name: "Barra e discos", hint: "" },
  { id: "trx", name: "Fitas de suspensão", hint: "tipo TRX" },
] as const;
export const EQUIP_NAME: Record<string, string> = Object.fromEntries(EQUIPMENT.map((e) => [e.id, e.name]));

type Pattern = "squat" | "hinge" | "lunge" | "push_h" | "push_v" | "pull_v" | "pull_h" | "core" | "biceps" | "triceps" | "cardio" | "mobility";
export type Exercise = { id: string; name: string; pattern: Pattern; needs: string[]; muscles: string; timed?: boolean; tip?: string };

// Ordem = preferência: o primeiro exercício cujo equipamento tens é o escolhido.
export const EXERCISES: Exercise[] = [
  { id: "agach-barra", name: "Agachamento com barra", pattern: "squat", needs: ["barra_discos"], muscles: "Pernas, glúteos" },
  { id: "goblet-kb", name: "Agachamento goblet", pattern: "squat", needs: ["kettlebell"], muscles: "Pernas, glúteos, core", tip: "Peito alto, cotovelos por dentro dos joelhos." },
  { id: "goblet-halter", name: "Agachamento goblet com halter", pattern: "squat", needs: ["halteres"], muscles: "Pernas, glúteos, core" },
  { id: "agach-banda", name: "Agachamento com banda", pattern: "squat", needs: ["bandas"], muscles: "Pernas, glúteos" },
  { id: "agach-pc", name: "Agachamento", pattern: "squat", needs: [], muscles: "Pernas, glúteos" },
  { id: "rdl-barra", name: "Peso morto romeno com barra", pattern: "hinge", needs: ["barra_discos"], muscles: "Posteriores, glúteos" },
  { id: "rdl-halteres", name: "Peso morto romeno com halteres", pattern: "hinge", needs: ["halteres"], muscles: "Posteriores, glúteos", tip: "Costas neutras, anca para trás." },
  { id: "swing", name: "Kettlebell swing", pattern: "hinge", needs: ["kettlebell"], muscles: "Glúteos, posteriores, core" },
  { id: "goodmorning-banda", name: "Good morning com banda", pattern: "hinge", needs: ["bandas"], muscles: "Posteriores, lombar" },
  { id: "ponte", name: "Ponte de glúteos", pattern: "hinge", needs: [], muscles: "Glúteos" },
  { id: "bulgaro", name: "Agachamento búlgaro com halteres", pattern: "lunge", needs: ["halteres", "banco"], muscles: "Quadríceps, glúteos" },
  { id: "lunge-halteres", name: "Lunges com halteres", pattern: "lunge", needs: ["halteres"], muscles: "Quadríceps, glúteos" },
  { id: "lunge-kb", name: "Lunge reverso com kettlebell", pattern: "lunge", needs: ["kettlebell"], muscles: "Quadríceps, glúteos" },
  { id: "lunge-pc", name: "Lunges alternados", pattern: "lunge", needs: [], muscles: "Quadríceps, glúteos" },
  { id: "supino-barra", name: "Supino com barra", pattern: "push_h", needs: ["barra_discos", "banco"], muscles: "Peito, tríceps" },
  { id: "supino-halteres", name: "Supino com halteres", pattern: "push_h", needs: ["halteres", "banco"], muscles: "Peito, ombros, tríceps" },
  { id: "supino-chao", name: "Supino no chão com halteres", pattern: "push_h", needs: ["halteres"], muscles: "Peito, tríceps" },
  { id: "flexoes", name: "Flexões", pattern: "push_h", needs: [], muscles: "Peito, tríceps, core" },
  { id: "press-barra", name: "Press militar com barra", pattern: "push_v", needs: ["barra_discos"], muscles: "Ombros, tríceps" },
  { id: "press-halteres", name: "Press de ombros com halteres", pattern: "push_v", needs: ["halteres"], muscles: "Ombros, tríceps" },
  { id: "press-kb", name: "Press com kettlebell", pattern: "push_v", needs: ["kettlebell"], muscles: "Ombros, core" },
  { id: "press-banda", name: "Press de ombros com banda", pattern: "push_v", needs: ["bandas"], muscles: "Ombros" },
  { id: "pike", name: "Flexões pike", pattern: "push_v", needs: [], muscles: "Ombros, tríceps" },
  { id: "elevacoes", name: "Elevações", pattern: "pull_v", needs: ["barra_elevacoes"], muscles: "Dorsais, bíceps", tip: "Se ainda não fazes todas as reps, usa uma banda como ajuda." },
  { id: "puxada-banda", name: "Puxada com banda", pattern: "pull_v", needs: ["bandas"], muscles: "Dorsais, bíceps" },
  { id: "pullover", name: "Pullover com halter", pattern: "pull_v", needs: ["halteres"], muscles: "Dorsais, peito" },
  { id: "superman-pull", name: "Superman com puxada", pattern: "pull_v", needs: [], muscles: "Dorsais, lombar" },
  { id: "remada-barra", name: "Remada com barra", pattern: "pull_h", needs: ["barra_discos"], muscles: "Costas, bíceps" },
  { id: "remada-halteres", name: "Remada com halteres", pattern: "pull_h", needs: ["halteres"], muscles: "Costas, bíceps" },
  { id: "remada-kb", name: "Remada com kettlebell", pattern: "pull_h", needs: ["kettlebell"], muscles: "Costas, bíceps" },
  { id: "remada-trx", name: "Remada em suspensão", pattern: "pull_h", needs: ["trx"], muscles: "Costas, bíceps" },
  { id: "remada-banda", name: "Remada com banda", pattern: "pull_h", needs: ["bandas"], muscles: "Costas" },
  { id: "remada-toalha", name: "Remada isométrica com toalha", pattern: "pull_h", needs: [], muscles: "Costas" },
  { id: "prancha", name: "Prancha", pattern: "core", needs: [], muscles: "Core", timed: true },
  { id: "deadbug", name: "Dead bug", pattern: "core", needs: [], muscles: "Core" },
  { id: "russian-kb", name: "Russian twist com kettlebell", pattern: "core", needs: ["kettlebell"], muscles: "Oblíquos" },
  { id: "prancha-lat", name: "Prancha lateral", pattern: "core", needs: [], muscles: "Oblíquos", timed: true },
  { id: "curl-halteres", name: "Curl de bíceps com halteres", pattern: "biceps", needs: ["halteres"], muscles: "Bíceps" },
  { id: "curl-banda", name: "Curl com banda", pattern: "biceps", needs: ["bandas"], muscles: "Bíceps" },
  { id: "curl-kb", name: "Curl com kettlebell", pattern: "biceps", needs: ["kettlebell"], muscles: "Bíceps" },
  { id: "triceps-halter", name: "Extensão de tríceps com halter", pattern: "triceps", needs: ["halteres"], muscles: "Tríceps" },
  { id: "fundos-banco", name: "Fundos no banco", pattern: "triceps", needs: ["banco"], muscles: "Tríceps" },
  { id: "fundos-cadeira", name: "Fundos numa cadeira", pattern: "triceps", needs: [], muscles: "Tríceps" },
  { id: "corda", name: "Saltos à corda", pattern: "cardio", needs: ["corda"], muscles: "Cardio", timed: true },
  { id: "bike-sprint", name: "Sprints na bicicleta", pattern: "cardio", needs: ["bicicleta"], muscles: "Cardio", timed: true },
  { id: "swing-hiit", name: "Kettlebell swing rápido", pattern: "cardio", needs: ["kettlebell"], muscles: "Cardio, glúteos", timed: true },
  { id: "burpees", name: "Burpees", pattern: "cardio", needs: [], muscles: "Corpo inteiro", timed: true },
  { id: "mountain", name: "Mountain climbers", pattern: "cardio", needs: [], muscles: "Core, cardio", timed: true },
  { id: "jacks", name: "Jumping jacks", pattern: "cardio", needs: [], muscles: "Cardio", timed: true },
  { id: "agach-salto", name: "Agachamento com salto", pattern: "cardio", needs: [], muscles: "Pernas, cardio", timed: true },
  { id: "gato-vaca", name: "Gato-vaca", pattern: "mobility", needs: [], muscles: "Coluna", timed: true },
  { id: "flexores", name: "Alongamento dos flexores da anca", pattern: "mobility", needs: [], muscles: "Anca", timed: true },
  { id: "toracica", name: "Rotação torácica", pattern: "mobility", needs: [], muscles: "Coluna torácica", timed: true },
  { id: "agach-profundo", name: "Agachamento profundo isométrico", pattern: "mobility", needs: [], muscles: "Anca, tornozelos", timed: true },
  { id: "pombo", name: "Postura do pombo", pattern: "mobility", needs: [], muscles: "Glúteos, anca", timed: true },
  { id: "ombros-banda", name: "Deslocações de ombro", pattern: "mobility", needs: [], muscles: "Ombros", timed: true },
];
export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export function available(equipment: string[]) {
  const have = new Set(equipment);
  return EXERCISES.filter((e) => e.needs.every((n) => have.has(n)));
}
/** n-ésima opção disponível para um padrão (para variar entre treinos A/B). */
function pick(equipment: string[], pattern: Pattern, n = 0, exclude: string[] = []) {
  const opts = available(equipment).filter((e) => e.pattern === pattern && !exclude.includes(e.id));
  return opts[Math.min(n, opts.length - 1)];
}
export function alternatives(equipment: string[], exId: string) {
  const ex = EXERCISE_BY_ID[exId];
  return available(equipment).filter((e) => e.pattern === ex.pattern && e.id !== exId);
}

export type PlannedExercise = { id: string; sets: number; reps: string; rest: number };
export type Session = {
  key: string;
  title: string;
  kind: "forca" | "hiit" | "mobilidade" | "descanso";
  minutes: number;
  exercises: PlannedExercise[];
  equipment: string[];
};

type Goal = "perder" | "ganhar" | "recomp" | "condicao";
function scheme(goal: Goal) {
  if (goal === "ganhar") return { sets: 4, reps: "8–10", rest: 90 };
  if (goal === "condicao") return { sets: 3, reps: "12–15", rest: 45 };
  return { sets: 3, reps: "10–12", rest: 60 };
}

function strength(key: string, title: string, patterns: [Pattern, number][], eq: string[], goal: Goal): Session {
  const s = scheme(goal);
  const used: string[] = [];
  const exercises: PlannedExercise[] = [];
  for (const [p, n] of patterns) {
    const ex = pick(eq, p, n, used);
    if (!ex) continue;
    used.push(ex.id);
    const core = p === "core";
    exercises.push({ id: ex.id, sets: core ? 3 : s.sets, reps: ex.timed ? "40 s" : core ? "12" : s.reps, rest: core ? 45 : s.rest });
  }
  const minutes = Math.round(exercises.reduce((t, e) => t + e.sets * (1 + e.rest / 60), 0) + 8);
  return { key, title, kind: "forca", minutes, exercises, equipment: equipOf(exercises) };
}
function equipOf(ex: PlannedExercise[]) {
  return [...new Set(ex.flatMap((e) => EXERCISE_BY_ID[e.id].needs))];
}
function hiit(eq: string[]): Session {
  const opts = available(eq).filter((e) => e.pattern === "cardio").slice(0, 5);
  const exercises = opts.map((e) => ({ id: e.id, sets: 4, reps: "40 s", rest: 20 }));
  return { key: "hiit", title: "HIIT", kind: "hiit", minutes: 25, exercises, equipment: equipOf(exercises) };
}
function mobility(): Session {
  const exercises = EXERCISES.filter((e) => e.pattern === "mobility").map((e) => ({ id: e.id, sets: 2, reps: "45 s", rest: 15 }));
  return { key: "mob", title: "Mobilidade", kind: "mobilidade", minutes: 20, exercises, equipment: [] };
}
const REST: Session = { key: "descanso", title: "Descanso ativo", kind: "descanso", minutes: 30, exercises: [], equipment: [] };

/** Plano semanal: weekday (1..7) → sessão. */
export function weekPlan(equipment: string[], days: number[], goal: Goal): Record<number, Session> {
  const eq = equipment;
  const fullA = () => strength("fullA", "Full body A", [["squat", 0], ["push_h", 0], ["hinge", 0], ["pull_h", 0], ["push_v", 0], ["core", 0]], eq, goal);
  const fullB = () => strength("fullB", "Full body B", [["lunge", 0], ["pull_v", 0], ["hinge", 1], ["push_h", 1], ["pull_h", 1], ["core", 1]], eq, goal);
  const supA = () => strength("supA", "Superior A", [["push_h", 0], ["pull_v", 0], ["push_v", 0], ["pull_h", 0], ["biceps", 0], ["triceps", 0]], eq, goal);
  const supB = () => strength("supB", "Superior B", [["pull_v", 0], ["push_h", 1], ["pull_h", 1], ["push_v", 1], ["triceps", 1], ["core", 2]], eq, goal);
  const inf = () => strength("inf", "Inferior", [["squat", 0], ["hinge", 0], ["lunge", 0], ["hinge", 2], ["core", 0], ["core", 3]], eq, goal);
  const orders: Record<number, (() => Session)[]> = {
    1: [fullA],
    2: [fullA, fullB],
    3: goal === "condicao" ? [fullA, () => hiit(eq), fullB] : [fullA, fullB, () => hiit(eq)],
    4: [supA, inf, () => hiit(eq), fullB],
    5: [supA, () => hiit(eq), inf, supB, fullA],
    6: [supA, () => hiit(eq), inf, supB, fullA, mobility],
    7: [supA, () => hiit(eq), inf, mobility, supB, fullA, () => REST],
  };
  const sorted = [...days].sort((a, b) => a - b);
  const order = orders[Math.min(7, Math.max(1, sorted.length))] ?? orders[3];
  const plan: Record<number, Session> = {};
  for (let d = 1; d <= 7; d++) plan[d] = REST;
  sorted.forEach((d, i) => (plan[d] = order[i % order.length]()));
  return plan;
}

/** kcal estimadas para uma sessão (MET aproximado), ajustado ao peso. */
export function sessionKcal(kind: Session["kind"], minutes: number, weightKg: number) {
  const perMin = { forca: 5.5, hiit: 10, mobilidade: 3, descanso: 4 }[kind];
  return Math.round(perMin * minutes * (weightKg / 80));
}

export function equipmentLabel(ids: string[]) {
  if (!ids.length) return "Peso corporal";
  return ids.map((i) => EQUIP_NAME[i]?.toLowerCase() ?? i).join(" · ").replace(/^./, (c) => c.toUpperCase());
}

export function repRange(reps: string) {
  const m = reps.match(/(\d+)(?:–(\d+))?/);
  if (!m) return { lo: 10, hi: 10 };
  return { lo: Number(m[1]), hi: Number(m[2] ?? m[1]) };
}

type Hist = { date: string; sets: { ex: string; weight: number | null; reps: number; done: boolean }[] }[];
/** Últimas séries feitas de um exercício (sessão mais recente onde aparece). */
export function lastSetsFor(history: Hist, exId: string) {
  for (let i = history.length - 1; i >= 0; i--) {
    const s = history[i].sets.filter((x) => x.ex === exId && x.done);
    if (s.length) return s;
  }
  return [];
}
/** Progressão dupla: se bateste o topo das reps em todas as séries, sobe a carga. */
export function suggestion(history: Hist, ex: PlannedExercise) {
  const last = lastSetsFor(history, ex.id);
  const { lo, hi } = repRange(ex.reps);
  const w = last.length ? Math.max(...last.map((s) => s.weight ?? 0)) : null;
  const all = last.length >= ex.sets && last.every((s) => s.reps >= hi);
  const needsWeight = EXERCISE_BY_ID[ex.id]?.needs.some((n) => ["halteres", "kettlebell", "barra_discos"].includes(n));
  if (!last.length) return { weight: null as number | null, reps: lo, up: false };
  if (all && needsWeight && w) return { weight: w + (EXERCISE_BY_ID[ex.id].needs.includes("barra_discos") ? 2.5 : 2), reps: lo, up: true };
  if (all) return { weight: w || null, reps: hi + 2, up: true };
  return { weight: w || null, reps: Math.max(lo, Math.min(hi, Math.max(...last.map((s) => s.reps)))), up: false };
}
