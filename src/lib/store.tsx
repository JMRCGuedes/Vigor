"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { registerSW } from "./push";
import { addDays, today } from "./format";
import type { DailyStats, FoodLog, PantryItem, Profile, Weight, WorkoutSession } from "./types";
import { adaptiveTdee, bmr, dailyTarget, latestWeight, macroTargets, stepsKcal } from "./calc";
import { sessionKcal } from "./training";

type Core = {
  session: Session | null;
  ready: boolean;
  profile: Profile | null;
  weights: Weight[];
  logs: FoodLog[]; // últimos 35 dias
  workouts: WorkoutSession[]; // últimos 90 dias
  stats: DailyStats[]; // últimos 35 dias
  pantry: PantryItem[];
  reload: (what?: Key[]) => Promise<void>;
};
type Key = "profile" | "weights" | "logs" | "workouts" | "stats" | "pantry";

const Ctx = createContext<Core | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [weights, setWeights] = useState<Weight[]>([]);
  const [logs, setLogs] = useState<FoodLog[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [pantry, setPantry] = useState<PantryItem[]>([]);
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    registerSW().catch(() => {});
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecked(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (!s) {
        // saiu da conta: não deixar dados da pessoa anterior em memória
        setProfile(null); setWeights([]); setLogs([]); setWorkouts([]); setStats([]); setPantry([]); setLoadedFor(null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const uid = session?.user.id;
  const reload = useCallback(
    async (what: Key[] = ["profile", "weights", "logs", "workouts", "stats", "pantry"]) => {
      if (!uid) return;
      const since35 = addDays(today(), -35);
      const jobs: PromiseLike<unknown>[] = [];
      if (what.includes("profile"))
        jobs.push(supabase.from("profiles").select("*").eq("user_id", uid).maybeSingle().then(({ data }) => setProfile(data as Profile | null)));
      if (what.includes("weights"))
        jobs.push(supabase.from("weights").select("id,date,kg").order("date").then(({ data }) => setWeights((data ?? []) as Weight[])));
      if (what.includes("logs"))
        jobs.push(supabase.from("food_logs").select("*").gte("date", since35).order("created_at").then(({ data }) => setLogs((data ?? []) as FoodLog[])));
      if (what.includes("workouts"))
        jobs.push(supabase.from("workout_sessions").select("*").gte("date", addDays(today(), -90)).order("date").then(({ data }) => setWorkouts((data ?? []) as WorkoutSession[])));
      if (what.includes("stats"))
        jobs.push(supabase.from("daily_stats").select("date,water_ml,steps,sleep_min").gte("date", since35).then(({ data }) => setStats((data ?? []) as DailyStats[])));
      if (what.includes("pantry"))
        jobs.push(supabase.from("pantry_items").select("*").order("created_at").then(({ data }) => setPantry((data ?? []) as PantryItem[])));
      await Promise.all(jobs);
    },
    [uid],
  );

  useEffect(() => {
    if (!uid) return;
    reload().then(() => setLoadedFor(uid));
  }, [uid, reload]);

  const ready = authChecked && (!session || loadedFor === uid);

  useEffect(() => {
    if (!ready) return;
    if (!session && path !== "/login") router.replace("/login");
    else if (session && path === "/login") router.replace("/");
    else if (session && !profile?.onboarded && path !== "/onboarding") router.replace("/onboarding");
  }, [ready, session, profile, path, router]);

  const value = useMemo(
    () => ({ session, ready, profile, weights, logs, workouts, stats, pantry, reload }),
    [session, ready, profile, weights, logs, workouts, stats, pantry, reload],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCore fora do AppProvider");
  return c;
}

/** Números do dia derivados do perfil e registos. */
export function useToday(date = today()) {
  const { profile, weights, logs, workouts, stats } = useCore();
  return useMemo(() => {
    if (!profile) return null;
    const weight = latestWeight(profile, weights);
    const tdeeInfo = adaptiveTdee(profile, weight, weights, logs);
    const target = dailyTarget(profile, tdeeInfo.tdee, weight);
    const macros = macroTargets(profile, target, weight);
    const dayLogs = logs.filter((l) => l.date === date);
    const eaten = dayLogs.reduce(
      (t, l) => ({ kcal: t.kcal + Number(l.kcal), protein: t.protein + Number(l.protein), carbs: t.carbs + Number(l.carbs), fat: t.fat + Number(l.fat) }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    );
    const st = stats.find((s) => s.date === date) ?? { date, water_ml: 0, steps: 0, sleep_min: null };
    const dayWorkouts = workouts.filter((w) => w.date === date && !w.skipped);
    const trainingKcal = dayWorkouts.reduce((t, w) => t + (w.kcal ?? 0), 0);
    const b = bmr(profile, weight);
    const steps = stepsKcal(st.steps, weight);
    const tef = Math.round(eaten.kcal * 0.1);
    const burned = b + steps + trainingKcal + tef;
    return { weight, tdeeInfo, target, macros, eaten, dayLogs, stats: st, dayWorkouts, trainingKcal, bmr: b, stepsKcal: steps, tef, burned };
  }, [profile, weights, logs, workouts, stats, date]);
}

export async function upsertStats(date: string, patch: Partial<{ water_ml: number; steps: number; sleep_min: number | null }>, current?: Partial<DailyStats>) {
  const row = { date, water_ml: current?.water_ml ?? 0, steps: current?.steps ?? 0, sleep_min: current?.sleep_min ?? null, ...patch };
  return supabase.from("daily_stats").upsert(row, { onConflict: "user_id,date" });
}

export { sessionKcal };
