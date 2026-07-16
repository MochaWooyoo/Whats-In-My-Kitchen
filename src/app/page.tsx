"use client";

import { useCallback, useState } from "react";
import type { RecipeResult, SelectedIngredient } from "@/lib/spoonacular";
import IngredientPanel from "@/components/IngredientPanel";
import RecipePanel from "@/components/RecipePanel";

export default function Home() {
  const [ingredients, setIngredients] = useState<SelectedIngredient[]>([]);
  const [recipes, setRecipes] = useState<RecipeResult[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = useCallback((ingredient: SelectedIngredient) => {
    setIngredients((prev) => {
      if (prev.some((i) => i.id === ingredient.id)) return prev;
      return [...prev, ingredient];
    });
  }, []);

  const handleRemove = useCallback((id: number) => {
    setIngredients((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const handleGenerate = useCallback(async () => {
    if (ingredients.length === 0) return;

    setIsGenerating(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await fetch("/api/recipes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ingredients: ingredients.map((i) => i.name),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setRecipes([]);
        return;
      }

      setRecipes(data.recipes ?? []);
    } catch {
      setError("Could not connect to the server. Please try again.");
      setRecipes([]);
    } finally {
      setIsGenerating(false);
    }
  }, [ingredients]);

  return (
    <main className="relative min-h-screen">
      {/* Anime-style kitchen background */}
      <div
        className="fixed inset-0 bg-gradient-to-br from-[#FFF5EB] via-[#FFE8D6] to-[#E8F0FF] bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/kitchen-bg.jpg'), linear-gradient(135deg, #FFF5EB 0%, #FFE8D6 50%, #E8F0FF 100%)",
        }}
      />
      <div className="fixed inset-0 bg-white/30 backdrop-blur-[2px]" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Title */}
        <header className="mb-6 text-center sm:mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
            What&apos;s In My Kitchen
          </h1>
          <p className="mt-1 text-sm text-text-secondary sm:text-base">
            Discover recipes from the ingredients you already have
          </p>
        </header>

        {/* Two-panel layout: recipes left, ingredients right (matches mock) */}
        <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-[1fr_380px] lg:gap-6">
          <div className="order-2 min-h-[500px] lg:order-1 lg:min-h-0">
            <RecipePanel
              recipes={recipes}
              isLoading={isGenerating}
              hasSearched={hasSearched}
              error={error}
            />
          </div>
          <div className="order-1 min-h-[480px] lg:order-2 lg:min-h-0">
            <IngredientPanel
              ingredients={ingredients}
              onAdd={handleAdd}
              onRemove={handleRemove}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
