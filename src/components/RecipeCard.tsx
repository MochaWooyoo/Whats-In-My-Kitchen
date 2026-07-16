"use client";

import Image from "next/image";
import type { RecipeResult } from "@/lib/spoonacular";

interface RecipeCardProps {
  recipe: RecipeResult;
  index: number;
}

export default function RecipeCard({ recipe, index }: RecipeCardProps) {
  const isReady = recipe.missedIngredientCount === 0;

  return (
    <div
      className={`animate-fade-in-up rounded-card border bg-white p-5 shadow-card transition-shadow hover:shadow-md ${
        isReady ? "border-[#FFD4A8]" : "border-black/5"
      }`}
      style={{ animationDelay: `${index * 0.06}s`, opacity: 0 }}
    >
      <div className="flex gap-4">
        {/* Recipe image */}
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-pastel-orange">
          {recipe.image ? (
            <Image
              src={recipe.image}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="64px"
              unoptimized
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-2xl">
              🍳
            </span>
          )}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-extrabold leading-tight text-text-primary">
              {recipe.title}
            </h3>
            {isReady ? (
              <span className="shrink-0 rounded-chip bg-pastel-green-light px-3 py-1 text-xs font-bold text-pastel-green">
                ✓ Ready to cook!
              </span>
            ) : (
              <span className="shrink-0 rounded-chip bg-pastel-orange px-3 py-1 text-xs font-bold text-[#D4845A]">
                Missing {recipe.missedIngredientCount} ingredient
                {recipe.missedIngredientCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {recipe.summary && (
            <p className="mb-2 line-clamp-2 text-sm leading-relaxed text-text-secondary">
              {recipe.summary}
            </p>
          )}

          {/* Missing ingredients */}
          {!isReady && recipe.missedIngredients.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1.5">
              {recipe.missedIngredients.slice(0, 4).map((ing) => (
                <span
                  key={ing.id}
                  className="rounded-chip bg-pastel-peach px-2.5 py-0.5 text-xs font-semibold text-[#C4785A]"
                >
                  + {ing.name}
                </span>
              ))}
              {recipe.missedIngredients.length > 4 && (
                <span className="rounded-chip bg-pastel-peach px-2.5 py-0.5 text-xs font-semibold text-[#C4785A]">
                  +{recipe.missedIngredients.length - 4} more
                </span>
              )}
            </div>
          )}

          {/* Metadata row */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
            <span className="flex items-center gap-1">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 6v6l4 2" strokeLinecap="round" />
              </svg>
              {recipe.readyInMinutes} min
            </span>
            <span className="flex items-center gap-1">
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                <circle cx="9" cy="7" r="4" />
              </svg>
              {recipe.servings} servings
            </span>
            <span
              className={`font-semibold ${
                recipe.difficulty === "Easy"
                  ? "text-pastel-green"
                  : recipe.difficulty === "Medium"
                    ? "text-[#D4845A]"
                    : "text-red-400"
              }`}
            >
              {recipe.difficulty}
            </span>
          </div>

          {/* Tags */}
          {recipe.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {recipe.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-chip border border-black/5 bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-text-secondary"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
