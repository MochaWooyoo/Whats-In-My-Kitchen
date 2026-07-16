import { NextRequest, NextResponse } from "next/server";
import {
  getApiKey,
  SPOONACULAR_BASE,
  ingredientImageUrl,
  stripHtml,
  inferDifficulty,
  buildTags,
  type RecipeResult,
  type RecipeIngredient,
} from "@/lib/spoonacular";

interface FindByIngredientsResponse {
  id: number;
  title: string;
  image: string;
  imageType: string;
  usedIngredientCount: number;
  missedIngredientCount: number;
  missedIngredients: Array<{ id: number; name: string; image: string }>;
  usedIngredients: Array<{ id: number; name: string; image: string }>;
  likes: number;
}

interface RecipeInfoResponse {
  id: number;
  title: string;
  summary: string;
  readyInMinutes: number;
  servings: number;
  diets: string[];
  dishTypes: string[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const ingredientNames: string[] = body.ingredients ?? [];

    if (!Array.isArray(ingredientNames) || ingredientNames.length === 0) {
      return NextResponse.json(
        { error: "Please add at least one ingredient" },
        { status: 400 }
      );
    }

    const apiKey = getApiKey();
    const ingredientsParam = ingredientNames.join(",");

    const findUrl = new URL(`${SPOONACULAR_BASE}/recipes/findByIngredients`);
    findUrl.searchParams.set("ingredients", ingredientsParam);
    findUrl.searchParams.set("number", "20");
    findUrl.searchParams.set("ranking", "2");
    findUrl.searchParams.set("ignorePantry", "true");
    findUrl.searchParams.set("apiKey", apiKey);

    const findResponse = await fetch(findUrl.toString());

    if (!findResponse.ok) {
      const errorText = await findResponse.text();
      return NextResponse.json(
        { error: "Failed to find recipes", details: errorText },
        { status: findResponse.status }
      );
    }

    const findData: FindByIngredientsResponse[] = await findResponse.json();

    if (findData.length === 0) {
      return NextResponse.json({ recipes: [] });
    }

    const recipeIds = findData.map((r) => r.id).join(",");

    const infoUrl = new URL(`${SPOONACULAR_BASE}/recipes/informationBulk`);
    infoUrl.searchParams.set("ids", recipeIds);
    infoUrl.searchParams.set("includeNutrition", "false");
    infoUrl.searchParams.set("apiKey", apiKey);

    const infoResponse = await fetch(infoUrl.toString());

    if (!infoResponse.ok) {
      const errorText = await infoResponse.text();
      return NextResponse.json(
        { error: "Failed to fetch recipe details", details: errorText },
        { status: infoResponse.status }
      );
    }

    const infoData: RecipeInfoResponse[] = await infoResponse.json();
    const infoMap = new Map(infoData.map((r) => [r.id, r]));

    const recipes: RecipeResult[] = findData
      .map((recipe) => {
        const info = infoMap.get(recipe.id);
        const totalIngredients =
          recipe.usedIngredientCount + recipe.missedIngredientCount;

        const mapIngredient = (ing: {
          id: number;
          name: string;
          image: string;
        }): RecipeIngredient => ({
          id: ing.id,
          name: ing.name,
          image: ingredientImageUrl(ing.image),
        });

        return {
          id: recipe.id,
          title: recipe.title,
          image: recipe.image,
          readyInMinutes: info?.readyInMinutes ?? 30,
          servings: info?.servings ?? 2,
          missedIngredientCount: recipe.missedIngredientCount,
          usedIngredientCount: recipe.usedIngredientCount,
          missedIngredients: recipe.missedIngredients.map(mapIngredient),
          usedIngredients: recipe.usedIngredients.map(mapIngredient),
          summary: info?.summary ? stripHtml(info.summary).slice(0, 160) + "…" : undefined,
          diets: info?.diets,
          dishTypes: info?.dishTypes,
          difficulty: inferDifficulty(
            info?.readyInMinutes ?? 30,
            totalIngredients
          ),
          tags: buildTags({
            readyInMinutes: info?.readyInMinutes ?? 30,
            diets: info?.diets,
            dishTypes: info?.dishTypes,
          }),
        };
      })
      .sort((a, b) => {
        if (a.missedIngredientCount !== b.missedIngredientCount) {
          return a.missedIngredientCount - b.missedIngredientCount;
        }
        if (b.usedIngredientCount !== a.usedIngredientCount) {
          return b.usedIngredientCount - a.usedIngredientCount;
        }
        return a.readyInMinutes - b.readyInMinutes;
      });

    return NextResponse.json({ recipes });
  } catch (error) {
    console.error("Recipe generation error:", error);
    return NextResponse.json(
      { error: "Recipe generation failed" },
      { status: 500 }
    );
  }
}
