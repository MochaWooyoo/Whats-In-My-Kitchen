export const SPOONACULAR_BASE = "https://api.spoonacular.com";

export function getApiKey(): string {
  const key = process.env.SPOONACULAR_API_KEY;
  if (!key) {
    throw new Error("SPOONACULAR_API_KEY is not configured");
  }
  return key;
}

export interface IngredientSuggestion {
  id: number;
  name: string;
  image: string;
}

export interface SelectedIngredient {
  id: number;
  name: string;
  image: string;
}

export interface RecipeIngredient {
  id: number;
  name: string;
  image: string;
}

export interface RecipeResult {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  missedIngredientCount: number;
  usedIngredientCount: number;
  missedIngredients: RecipeIngredient[];
  usedIngredients: RecipeIngredient[];
  summary?: string;
  diets?: string[];
  dishTypes?: string[];
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
}

export function ingredientImageUrl(image: string): string {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `https://img.spoonacular.com/ingredients_100x100/${image}`;
}

export function recipeImageUrl(image: string): string {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return image;
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

export function inferDifficulty(readyInMinutes: number, ingredientCount: number): "Easy" | "Medium" | "Hard" {
  if (readyInMinutes <= 25 && ingredientCount <= 8) return "Easy";
  if (readyInMinutes <= 45 && ingredientCount <= 12) return "Medium";
  return "Hard";
}

export function buildTags(recipe: {
  readyInMinutes: number;
  diets?: string[];
  dishTypes?: string[];
}): string[] {
  const tags: string[] = [];

  if (recipe.readyInMinutes <= 20) tags.push("Quick");
  if (recipe.diets?.includes("vegetarian")) tags.push("Vegetarian");
  if (recipe.diets?.includes("vegan")) tags.push("Vegan");
  if (recipe.dishTypes?.includes("comfort food")) tags.push("Comfort");
  if (recipe.dishTypes?.includes("main course")) tags.push("Main");
  if (recipe.dishTypes?.includes("breakfast")) tags.push("Breakfast");

  return tags.slice(0, 3);
}

/** Pastel chip colors cycling for ingredient pills */
export const CHIP_COLORS = [
  { bg: "#FFE4E1", border: "#FFB8B0" },
  { bg: "#FFF4CC", border: "#FFE08A" },
  { bg: "#EDE4FF", border: "#C9B8FF" },
  { bg: "#E8F5E9", border: "#A5D6A7" },
  { bg: "#E3F2FD", border: "#90CAF9" },
  { bg: "#FFF0E6", border: "#FFCC99" },
];

export function getChipColor(index: number) {
  return CHIP_COLORS[index % CHIP_COLORS.length];
}
