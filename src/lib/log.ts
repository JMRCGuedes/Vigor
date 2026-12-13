import { supabase } from "./supabase";
import { recipeMacros, type Recipe } from "./recipes";

export async function logRecipe(date: string, meal: string, r: Recipe, scale: number) {
  const m = recipeMacros(r, scale);
  return supabase.from("food_logs").insert({
    date, meal, name: r.name, amount: scale === 1 ? "1 dose" : `${String(Math.round(scale * 100) / 100).replace(".", ",")} dose`,
    kcal: Math.round(m.kcal), protein: Math.round(m.protein), carbs: Math.round(m.carbs), fat: Math.round(m.fat),
  });
}
