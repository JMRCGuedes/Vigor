import { FOOD_BY_ID, macrosFor } from "./foods";

export type MealType = "pa" | "lanche" | "principal" | "ceia";
export type Recipe = {
  id: string;
  name: string;
  types: MealType[];
  minutes: number;
  ing: [string, number][]; // [foodId, gramas para a dose base]
  steps: string[];
};

export const RECIPES: Recipe[] = [
  { id: "papas-aveia", name: "Papas de aveia com banana e whey", types: ["pa"], minutes: 8,
    ing: [["aveia", 60], ["leite", 200], ["banana", 100], ["whey", 30], ["especiarias", 1]],
    steps: ["Coze a aveia no leite em lume brando 4–5 min, a mexer.", "Desliga o lume e junta o whey, mexendo bem.", "Serve com a banana às rodelas e canela."] },
  { id: "ovos-mexidos", name: "Ovos mexidos com espinafres e torradas", types: ["pa", "principal"], minutes: 10,
    ing: [["ovos", 165], ["pao", 70], ["espinafres", 50], ["azeite", 5], ["especiarias", 1]],
    steps: ["Salteia os espinafres no azeite 1 min.", "Junta os ovos batidos e mexe em lume brando até ficarem cremosos.", "Tempera e serve com o pão torrado."] },
  { id: "bowl-iogurte", name: "Bowl de iogurte grego com aveia e frutos vermelhos", types: ["pa", "lanche"], minutes: 3,
    ing: [["iogurte", 250], ["aveia", 30], ["frutos_vermelhos", 100], ["mel", 7]],
    steps: ["Põe o iogurte numa taça.", "Cobre com a aveia, os frutos vermelhos e um fio de mel."] },
  { id: "panquecas", name: "Panquecas de aveia e banana", types: ["pa"], minutes: 15,
    ing: [["aveia", 50], ["ovos", 110], ["banana", 100], ["whey", 20], ["frutos_vermelhos", 60]],
    steps: ["Tritura a aveia, os ovos, a banana e o whey até ficar uma massa lisa.", "Coze pequenas panquecas numa frigideira antiaderente, 1–2 min de cada lado.", "Serve com os frutos vermelhos."] },
  { id: "iogurte-nozes", name: "Iogurte grego com nozes", types: ["lanche", "ceia"], minutes: 2,
    ing: [["iogurte", 170], ["nozes", 15], ["mel", 5]],
    steps: ["Junta as nozes partidas e o mel ao iogurte."] },
  { id: "maca-amendoim", name: "Maçã e manteiga de amendoim", types: ["lanche"], minutes: 2,
    ing: [["maca", 180], ["manteiga_amendoim", 16]],
    steps: ["Corta a maçã em gomos e barra com a manteiga de amendoim."] },
  { id: "queijo-fresco-canela", name: "Queijo fresco batido com canela", types: ["ceia", "lanche"], minutes: 2,
    ing: [["queijo_fresco", 250], ["frutos_vermelhos", 50], ["especiarias", 1]],
    steps: ["Mistura o queijo fresco batido com canela.", "Junta os frutos vermelhos por cima."] },
  { id: "tosta-atum", name: "Tosta de atum e tomate", types: ["lanche", "pa"], minutes: 5,
    ing: [["pao", 70], ["atum", 80], ["tomate", 60], ["especiarias", 1]],
    steps: ["Torra o pão.", "Cobre com o atum escorrido e o tomate às rodelas. Tempera com orégãos."] },
  { id: "batido", name: "Batido de banana e whey", types: ["lanche", "pa"], minutes: 3,
    ing: [["leite", 300], ["whey", 30], ["banana", 120]],
    steps: ["Tritura tudo com gelo até ficar cremoso."] },
  { id: "frango-salteado", name: "Frango salteado com brócolos e arroz", types: ["principal"], minutes: 25,
    ing: [["frango", 180], ["arroz", 70], ["brocolos", 150], ["pimento", 75], ["molho_soja", 15], ["azeite", 5]],
    steps: ["Coze o arroz em água com sal (12 min).", "Corta o frango em tiras e tempera com sal e pimenta.", "Salteia o frango no azeite 6 min; junta brócolos e pimento.", "Junta o molho de soja e o arroz, envolve 2 min e serve."] },
  { id: "bowl-frango-batata-doce", name: "Bowl de frango, batata-doce e espinafres", types: ["principal"], minutes: 35,
    ing: [["frango", 170], ["batata_doce", 250], ["espinafres", 80], ["azeite", 10], ["alho", 5], ["especiarias", 1]],
    steps: ["Corta a batata-doce em cubos, tempera com metade do azeite e paprica e assa 25 min a 200 °C.", "Grelha o frango temperado com alho e sal.", "Salteia os espinafres 1 min no resto do azeite.", "Monta a taça com tudo."] },
  { id: "wraps-frango", name: "Wraps de frango com pimento", types: ["principal"], minutes: 15,
    ing: [["tortilha", 120], ["frango", 160], ["pimento", 100], ["alface", 40], ["iogurte", 60], ["especiarias", 1]],
    steps: ["Salteia o frango em tiras com o pimento e paprica, 8 min.", "Mistura o iogurte com sal, pimenta e limão para o molho.", "Recheia as tortilhas com alface, frango e molho."] },
  { id: "salmao-forno", name: "Salmão no forno com batata-doce", types: ["principal"], minutes: 30,
    ing: [["salmao", 150], ["batata_doce", 250], ["brocolos", 150], ["azeite", 5], ["limao", 10], ["especiarias", 1]],
    steps: ["Assa a batata-doce em gomos 15 min a 200 °C.", "Junta o salmão temperado com limão e os brócolos ao tabuleiro.", "Assa mais 12–15 min."] },
  { id: "omelete", name: "Omelete de legumes com queijo", types: ["principal", "pa"], minutes: 12,
    ing: [["ovos", 165], ["espinafres", 60], ["cogumelos", 80], ["queijo", 20], ["tomate", 100], ["pao", 35], ["azeite", 3]],
    steps: ["Salteia os cogumelos e os espinafres no azeite.", "Junta os ovos batidos e o queijo; cozinha em lume brando e dobra.", "Serve com tomate e o pão."] },
  { id: "massa-atum", name: "Massa integral com atum e tomate", types: ["principal"], minutes: 20,
    ing: [["massa", 80], ["atum", 120], ["tomate_pelado", 200], ["cebola", 50], ["azeite", 5], ["alho", 5]],
    steps: ["Coze a massa.", "Refoga a cebola e o alho no azeite, junta o tomate e deixa apurar 8 min.", "Junta o atum e envolve com a massa."] },
  { id: "caril-grao", name: "Caril de grão com espinafres e arroz", types: ["principal"], minutes: 25,
    ing: [["grao", 200], ["espinafres", 80], ["leite_coco", 100], ["arroz", 60], ["cebola", 60], ["tomate_pelado", 100], ["especiarias", 1]],
    steps: ["Coze o arroz.", "Refoga a cebola, junta caril em pó e o tomate.", "Junta o grão e o leite de coco, coze 10 min; no fim, os espinafres.", "Serve com o arroz."] },
  { id: "bolonhesa", name: "Esparguete à bolonhesa leve", types: ["principal"], minutes: 30,
    ing: [["carne_picada", 150], ["massa", 80], ["tomate_pelado", 200], ["cebola", 60], ["cenoura", 60], ["azeite", 5], ["alho", 5]],
    steps: ["Refoga a cebola, o alho e a cenoura ralada no azeite.", "Junta a carne e deixa alourar.", "Junta o tomate e coze 15 min.", "Serve com a massa cozida."] },
  { id: "pescada-legumes", name: "Pescada cozida com batata e legumes", types: ["principal"], minutes: 25,
    ing: [["pescada", 200], ["batata", 250], ["cenoura", 80], ["brocolos", 100], ["azeite", 10]],
    steps: ["Coze a batata e a cenoura 15 min.", "Junta a pescada e os brócolos e coze mais 8 min.", "Tempera com o azeite."] },
  { id: "peru-quinoa", name: "Peru com quinoa e courgette", types: ["principal"], minutes: 25,
    ing: [["peru", 160], ["quinoa", 70], ["courgette", 150], ["pimento", 75], ["azeite", 10], ["especiarias", 1]],
    steps: ["Coze a quinoa 12 min.", "Grelha o peru em tiras.", "Salteia a courgette e o pimento no azeite e junta tudo."] },
  { id: "chili", name: "Chili de carne com feijão e arroz", types: ["principal"], minutes: 30,
    ing: [["carne_picada", 120], ["feijao", 150], ["tomate_pelado", 200], ["arroz", 60], ["pimento", 75], ["cebola", 50], ["especiarias", 1]],
    steps: ["Coze o arroz.", "Refoga a cebola e o pimento, junta a carne e alourar.", "Junta tomate, feijão, cominhos e paprica; coze 15 min."] },
  { id: "camarao-cuscuz", name: "Camarão salteado com cuscuz e courgette", types: ["principal"], minutes: 15,
    ing: [["camarao", 180], ["cuscuz", 70], ["courgette", 150], ["tomate", 100], ["azeite", 10], ["alho", 5]],
    steps: ["Hidrata o cuscuz em água a ferver 5 min.", "Salteia o camarão com alho no azeite 3 min.", "Junta a courgette e o tomate, 4 min, e envolve com o cuscuz."] },
  { id: "salada-atum-grao", name: "Salada de atum e grão", types: ["principal"], minutes: 10,
    ing: [["atum", 120], ["grao", 150], ["tomate", 120], ["alface", 80], ["cebola", 30], ["azeite", 10]],
    steps: ["Mistura tudo numa taça grande.", "Tempera com azeite, vinagre, sal e salsa."] },
];

export const RECIPE_BY_ID: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export function recipeMacros(r: Recipe, scale = 1) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  for (const [id, g] of r.ing) {
    const f = FOOD_BY_ID[id];
    if (!f) continue;
    const m = macrosFor(f, g * scale);
    t.kcal += m.kcal; t.protein += m.protein; t.carbs += m.carbs; t.fat += m.fat;
  }
  return t;
}

/** Fator para a receita bater um alvo de kcal (limitado para doses realistas). */
export function scaleFor(r: Recipe, targetKcal: number) {
  const base = recipeMacros(r).kcal;
  return Math.min(1.7, Math.max(0.6, targetKcal / base));
}
