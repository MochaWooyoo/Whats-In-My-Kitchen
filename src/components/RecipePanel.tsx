"use client";

import type { RecipeResult } from "@/lib/spoonacular";
import RecipeCard from "./RecipeCard";

interface RecipePanelProps {
  recipes: RecipeResult[];
  isLoading: boolean;
  hasSearched: boolean;
  error: string | null;
}

export default function RecipePanel({
  recipes,
  isLoading,
  hasSearched,
  error,
}: RecipePanelProps) {
  return (
    <div className="flex h-full flex-col rounded-panel bg-panel p-6 shadow-panel backdrop-blur-md sm:p-8">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="text-2xl">👨‍🍳</span>
            <h2 className="text-2xl font-extrabold text-text-primary">
              Your Recipes
            </h2>
          </div>
        </div>
        {recipes.length > 0 && (
          <span className="rounded-chip bg-pastel-green-light px-3 py-1 text-xs font-bold text-pastel-green">
            {recipes.length} found
          </span>
        )}
      </div>

      {/* Content */}
      <div className="recipe-scroll flex-1 overflow-y-auto pr-1">
        {error && (
          <div className="rounded-card border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="animate-pulse-soft rounded-card border border-black/5 bg-white p-5"
              >
                <div className="flex gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gray-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                    <div className="h-3 w-full rounded bg-gray-100" />
                    <div className="h-3 w-1/2 rounded bg-gray-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && !hasSearched && !error && (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center">
            <span className="mb-4 text-5xl opacity-30">🍽️</span>
            <p className="max-w-xs text-sm leading-relaxed text-text-muted">
              Add your ingredients on the right, then hit Generate Recipes to
              see what you can cook!
            </p>
          </div>
        )}

        {!isLoading && hasSearched && recipes.length === 0 && !error && (
          <div className="flex h-full flex-col items-center justify-center py-16 text-center">
            <span className="mb-4 text-5xl opacity-30">🔍</span>
            <p className="max-w-xs text-sm leading-relaxed text-text-muted">
              No recipes found with those ingredients. Try adding a few more
              items from your kitchen!
            </p>
          </div>
        )}

        {!isLoading && recipes.length > 0 && (
          <div className="flex flex-col gap-4">
            {recipes.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
