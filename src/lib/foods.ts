// Base de alimentos (valores por 100 g, aproximados — tabelas INSA/USDA).
export type Food = {
  id: string;
  name: string;
  kcal: number;
  p: number;
  c: number;
  f: number;
  unit?: { label: string; g: number };
  cat: "Proteína" | "Hidratos" | "Legumes e fruta" | "Laticínios" | "Gorduras e frutos secos" | "Outros";
  section: "Talho e peixaria" | "Mercearia" | "Frescos" | "Laticínios e ovos";
  aliases?: string[];
  basic?: boolean; // básicos de cozinha: não contam como "em falta"
};

export const FOODS: Food[] = [
  { id: "frango", name: "Peito de frango", kcal: 120, p: 23, c: 0, f: 2.6, cat: "Proteína", section: "Talho e peixaria", aliases: ["frango"] },
  { id: "peru", name: "Peito de peru", kcal: 110, p: 24, c: 0, f: 1.5, cat: "Proteína", section: "Talho e peixaria", aliases: ["peru"] },
  { id: "carne_picada", name: "Carne de vaca picada (5%)", kcal: 137, p: 21, c: 0, f: 5.5, cat: "Proteína", section: "Talho e peixaria", aliases: ["carne picada", "vaca"] },
  { id: "salmao", name: "Salmão", kcal: 208, p: 20, c: 0, f: 13, unit: { label: "lombo", g: 150 }, cat: "Proteína", section: "Talho e peixaria", aliases: ["salmao"] },
  { id: "pescada", name: "Pescada", kcal: 80, p: 18, c: 0, f: 0.8, cat: "Proteína", section: "Talho e peixaria", aliases: ["pescada", "peixe branco", "bacalhau fresco"] },
  { id: "camarao", name: "Camarão", kcal: 85, p: 20, c: 0, f: 0.5, cat: "Proteína", section: "Talho e peixaria", aliases: ["camarao", "gamba"] },
  { id: "atum", name: "Atum ao natural", kcal: 116, p: 26, c: 0, f: 1, unit: { label: "lata", g: 80 }, cat: "Proteína", section: "Mercearia", aliases: ["atum"] },
  { id: "ovos", name: "Ovos", kcal: 143, p: 12.6, c: 0.7, f: 9.5, unit: { label: "ovo", g: 55 }, cat: "Proteína", section: "Laticínios e ovos", aliases: ["ovo"] },
  { id: "whey", name: "Whey protein", kcal: 400, p: 80, c: 8, f: 6, unit: { label: "dose", g: 30 }, cat: "Proteína", section: "Mercearia", aliases: ["whey", "proteina em po"] },
  { id: "tofu", name: "Tofu", kcal: 120, p: 13, c: 2, f: 7, cat: "Proteína", section: "Frescos", aliases: ["tofu"] },
  { id: "grao", name: "Grão-de-bico cozido", kcal: 130, p: 7, c: 18, f: 2.5, unit: { label: "frasco escorrido", g: 250 }, cat: "Proteína", section: "Mercearia", aliases: ["grao"] },
  { id: "feijao", name: "Feijão cozido", kcal: 110, p: 7, c: 16, f: 0.5, unit: { label: "frasco escorrido", g: 250 }, cat: "Proteína", section: "Mercearia", aliases: ["feijao"] },
  { id: "lentilhas", name: "Lentilhas (cruas)", kcal: 352, p: 25, c: 50, f: 1, cat: "Proteína", section: "Mercearia", aliases: ["lentilha"] },
  { id: "arroz", name: "Arroz basmati (cru)", kcal: 355, p: 8, c: 78, f: 0.6, cat: "Hidratos", section: "Mercearia", aliases: ["arroz"] },
  { id: "arroz_cozido", name: "Arroz cozido", kcal: 130, p: 2.7, c: 28, f: 0.3, cat: "Hidratos", section: "Mercearia" },
  { id: "massa", name: "Massa integral (crua)", kcal: 350, p: 13, c: 66, f: 2.5, cat: "Hidratos", section: "Mercearia", aliases: ["massa", "esparguete", "penne", "fusilli"] },
  { id: "massa_cozida", name: "Massa cozida", kcal: 150, p: 5.5, c: 30, f: 1, cat: "Hidratos", section: "Mercearia" },
  { id: "quinoa", name: "Quinoa (crua)", kcal: 368, p: 14, c: 64, f: 6, cat: "Hidratos", section: "Mercearia", aliases: ["quinoa"] },
  { id: "cuscuz", name: "Cuscuz (cru)", kcal: 376, p: 13, c: 77, f: 0.6, cat: "Hidratos", section: "Mercearia", aliases: ["cuscuz", "couscous"] },
  { id: "batata_doce", name: "Batata-doce", kcal: 86, p: 1.6, c: 20, f: 0.1, unit: { label: "un.", g: 200 }, cat: "Hidratos", section: "Frescos", aliases: ["batata doce", "batata-doce"] },
  { id: "batata", name: "Batata", kcal: 77, p: 2, c: 17, f: 0.1, unit: { label: "un.", g: 150 }, cat: "Hidratos", section: "Frescos", aliases: ["batata"] },
  { id: "aveia", name: "Flocos de aveia", kcal: 372, p: 13, c: 60, f: 7, cat: "Hidratos", section: "Mercearia", aliases: ["aveia"] },
  { id: "pao", name: "Pão integral", kcal: 250, p: 10, c: 42, f: 3.5, unit: { label: "fatia", g: 35 }, cat: "Hidratos", section: "Mercearia", aliases: ["pao"] },
  { id: "tortilha", name: "Tortilhas integrais", kcal: 300, p: 9, c: 48, f: 8, unit: { label: "un.", g: 60 }, cat: "Hidratos", section: "Mercearia", aliases: ["tortilha", "wrap"] },
  { id: "brocolos", name: "Brócolos", kcal: 34, p: 2.8, c: 7, f: 0.4, cat: "Legumes e fruta", section: "Frescos", aliases: ["brocolo"] },
  { id: "espinafres", name: "Espinafres", kcal: 23, p: 2.9, c: 3.6, f: 0.4, cat: "Legumes e fruta", section: "Frescos", aliases: ["espinafre"] },
  { id: "pimento", name: "Pimento", kcal: 31, p: 1, c: 6, f: 0.3, unit: { label: "un.", g: 150 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["pimento"] },
  { id: "tomate", name: "Tomate", kcal: 18, p: 0.9, c: 3.9, f: 0.2, unit: { label: "un.", g: 120 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["tomate"] },
  { id: "tomate_pelado", name: "Tomate pelado (lata)", kcal: 24, p: 1.2, c: 4, f: 0.2, unit: { label: "lata", g: 400 }, cat: "Legumes e fruta", section: "Mercearia", aliases: ["tomate pelado", "polpa de tomate", "tomate triturado"] },
  { id: "cebola", name: "Cebola", kcal: 40, p: 1.1, c: 9, f: 0.1, unit: { label: "un.", g: 110 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["cebola"] },
  { id: "courgette", name: "Courgette", kcal: 17, p: 1.2, c: 3.1, f: 0.3, unit: { label: "un.", g: 250 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["courgette", "curgete"] },
  { id: "cenoura", name: "Cenoura", kcal: 41, p: 0.9, c: 10, f: 0.2, unit: { label: "un.", g: 80 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["cenoura"] },
  { id: "alface", name: "Alface / salada", kcal: 15, p: 1.4, c: 2.9, f: 0.2, cat: "Legumes e fruta", section: "Frescos", aliases: ["alface", "salada", "rucula", "mistura de folhas"] },
  { id: "cogumelos", name: "Cogumelos", kcal: 22, p: 3.1, c: 3.3, f: 0.3, cat: "Legumes e fruta", section: "Frescos", aliases: ["cogumelo"] },
  { id: "abacate", name: "Abacate", kcal: 160, p: 2, c: 9, f: 15, unit: { label: "un.", g: 150 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["abacate"] },
  { id: "banana", name: "Banana", kcal: 89, p: 1.1, c: 23, f: 0.3, unit: { label: "un.", g: 120 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["banana"] },
  { id: "maca", name: "Maçã", kcal: 52, p: 0.3, c: 14, f: 0.2, unit: { label: "un.", g: 180 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["maca"] },
  { id: "frutos_vermelhos", name: "Frutos vermelhos", kcal: 50, p: 1, c: 12, f: 0.3, cat: "Legumes e fruta", section: "Frescos", aliases: ["frutos vermelhos", "mirtilo", "morango", "framboesa"] },
  { id: "laranja", name: "Laranja", kcal: 47, p: 0.9, c: 12, f: 0.1, unit: { label: "un.", g: 160 }, cat: "Legumes e fruta", section: "Frescos", aliases: ["laranja"] },
  { id: "iogurte", name: "Iogurte grego natural", kcal: 97, p: 9, c: 4, f: 5, unit: { label: "un.", g: 125 }, cat: "Laticínios", section: "Laticínios e ovos", aliases: ["iogurte"] },
  { id: "queijo_fresco", name: "Queijo fresco batido", kcal: 60, p: 10, c: 3.5, f: 0.2, unit: { label: "embalagem", g: 250 }, cat: "Laticínios", section: "Laticínios e ovos", aliases: ["queijo fresco"] },
  { id: "leite", name: "Leite meio-gordo", kcal: 47, p: 3.3, c: 4.8, f: 1.6, cat: "Laticínios", section: "Laticínios e ovos", aliases: ["leite"] },
  { id: "queijo", name: "Queijo flamengo light", kcal: 260, p: 30, c: 0, f: 15, unit: { label: "fatia", g: 20 }, cat: "Laticínios", section: "Laticínios e ovos", aliases: ["queijo flamengo", "queijo"] },
  { id: "mozzarella", name: "Mozzarella", kcal: 250, p: 18, c: 2, f: 19, cat: "Laticínios", section: "Laticínios e ovos", aliases: ["mozzarella"] },
  { id: "azeite", name: "Azeite", kcal: 884, p: 0, c: 0, f: 100, unit: { label: "c. sopa", g: 13 }, cat: "Gorduras e frutos secos", section: "Mercearia", aliases: ["azeite"], basic: true },
  { id: "manteiga_amendoim", name: "Manteiga de amendoim", kcal: 588, p: 25, c: 20, f: 50, unit: { label: "c. sopa", g: 16 }, cat: "Gorduras e frutos secos", section: "Mercearia", aliases: ["manteiga de amendoim"] },
  { id: "nozes", name: "Nozes", kcal: 654, p: 15, c: 14, f: 65, cat: "Gorduras e frutos secos", section: "Mercearia", aliases: ["noz"] },
  { id: "amendoas", name: "Amêndoas", kcal: 579, p: 21, c: 22, f: 50, cat: "Gorduras e frutos secos", section: "Mercearia", aliases: ["amendoa"] },
  { id: "leite_coco", name: "Leite de coco light", kcal: 100, p: 1, c: 2, f: 10, cat: "Gorduras e frutos secos", section: "Mercearia", aliases: ["leite de coco"] },
  { id: "mel", name: "Mel", kcal: 304, p: 0.3, c: 82, f: 0, unit: { label: "c. chá", g: 7 }, cat: "Outros", section: "Mercearia", aliases: ["mel"] },
  { id: "molho_soja", name: "Molho de soja", kcal: 53, p: 8, c: 5, f: 0, unit: { label: "c. sopa", g: 15 }, cat: "Outros", section: "Mercearia", aliases: ["soja"] },
  { id: "chocolate", name: "Chocolate negro 85%", kcal: 600, p: 10, c: 20, f: 50, unit: { label: "quadrado", g: 10 }, cat: "Outros", section: "Mercearia", aliases: ["chocolate"] },
  { id: "alho", name: "Alho", kcal: 149, p: 6, c: 33, f: 0.5, cat: "Outros", section: "Frescos", aliases: ["alho"], basic: true },
  { id: "limao", name: "Limão", kcal: 29, p: 1, c: 9, f: 0.3, cat: "Outros", section: "Frescos", aliases: ["limao"], basic: true },
  { id: "especiarias", name: "Sal, pimenta e especiarias", kcal: 0, p: 0, c: 0, f: 0, cat: "Outros", section: "Mercearia", aliases: ["sal", "pimenta", "canela", "caril", "oregaos", "paprica"], basic: true },
];

export const FOOD_BY_ID: Record<string, Food> = Object.fromEntries(FOODS.map((f) => [f.id, f]));

export function macrosFor(food: { kcal: number; p: number; c: number; f: number }, grams: number) {
  const k = grams / 100;
  return { kcal: food.kcal * k, protein: food.p * k, carbs: food.c * k, fat: food.f * k };
}
