import { NextRequest, NextResponse } from "next/server";
import {
  getApiKey,
  SPOONACULAR_BASE,
  ingredientImageUrl,
  type IngredientSuggestion,
} from "@/lib/spoonacular";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json([]);
  }

  try {
    const apiKey = getApiKey();
    const url = new URL(`${SPOONACULAR_BASE}/food/ingredients/autocomplete`);
    url.searchParams.set("query", query);
    url.searchParams.set("number", "8");
    url.searchParams.set("apiKey", apiKey);

    const response = await fetch(url.toString(), {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: "Failed to search ingredients", details: errorText },
        { status: response.status }
      );
    }

    const data: Array<{ id: number; name: string; image: string }> =
      await response.json();

    const suggestions: IngredientSuggestion[] = data.map((item) => ({
      id: item.id,
      name: item.name,
      image: ingredientImageUrl(item.image),
    }));

    return NextResponse.json(suggestions);
  } catch (error) {
    console.error("Ingredient search error:", error);
    return NextResponse.json(
      { error: "Ingredient search failed" },
      { status: 500 }
    );
  }
}
