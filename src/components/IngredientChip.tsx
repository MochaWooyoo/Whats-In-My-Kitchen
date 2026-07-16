"use client";

import Image from "next/image";
import { getChipColor, type SelectedIngredient } from "@/lib/spoonacular";

interface IngredientChipProps {
  ingredient: SelectedIngredient;
  index: number;
  onRemove: (id: number) => void;
}

export default function IngredientChip({
  ingredient,
  index,
  onRemove,
}: IngredientChipProps) {
  const colors = getChipColor(index);

  return (
    <div
      className="flex items-center gap-3 rounded-chip px-4 py-3 transition-transform hover:scale-[1.01]"
      style={{
        backgroundColor: colors.bg,
        border: `1.5px solid ${colors.border}`,
      }}
    >
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white/60">
        {ingredient.image ? (
          <Image
            src={ingredient.image}
            alt={ingredient.name}
            fill
            className="object-cover"
            sizes="40px"
            unoptimized
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-lg">
            🥗
          </span>
        )}
      </div>

      <span className="flex-1 text-base font-bold capitalize text-text-primary">
        {ingredient.name}
      </span>

      <button
        type="button"
        onClick={() => onRemove(ingredient.id)}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-text-muted transition-colors hover:bg-black/5 hover:text-text-primary"
        aria-label={`Remove ${ingredient.name}`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M1 1l12 12M13 1L1 13" />
        </svg>
      </button>
    </div>
  );
}
