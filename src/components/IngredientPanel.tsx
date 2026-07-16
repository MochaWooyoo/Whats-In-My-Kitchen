"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { IngredientSuggestion, SelectedIngredient } from "@/lib/spoonacular";
import IngredientChip from "./IngredientChip";

interface IngredientPanelProps {
  ingredients: SelectedIngredient[];
  onAdd: (ingredient: SelectedIngredient) => void;
  onRemove: (id: number) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export default function IngredientPanel({
  ingredients,
  onAdd,
  onRemove,
  onGenerate,
  isGenerating,
}: IngredientPanelProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<IngredientSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchIngredients = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(
        `/api/ingredients/search?q=${encodeURIComponent(searchQuery)}`
      );
      if (res.ok) {
        const data: IngredientSuggestion[] = await res.json();
        const selectedIds = new Set(ingredients.map((i) => i.id));
        setSuggestions(data.filter((s) => !selectedIds.has(s.id)));
      }
    } catch {
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  }, [ingredients]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      searchIngredients(query);
    }, 250);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, searchIngredients]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectIngredient = (suggestion: IngredientSuggestion) => {
    onAdd({
      id: suggestion.id,
      name: suggestion.name,
      image: suggestion.image,
    });
    setQuery("");
    setSuggestions([]);
    setShowDropdown(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === "Enter" && highlightIndex >= 0) {
      e.preventDefault();
      selectIngredient(suggestions[highlightIndex]);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  return (
    <div className="flex h-full flex-col rounded-panel bg-panel p-6 shadow-panel backdrop-blur-md sm:p-8">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-2xl">🛒</span>
          <h2 className="text-2xl font-extrabold text-text-primary">
            My Ingredients
          </h2>
        </div>
        <p className="text-sm text-text-secondary">
          Search what you have at home
        </p>
      </div>

      {/* Search */}
      <div ref={searchRef} className="relative mb-5">
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShowDropdown(true);
              setHighlightIndex(-1);
            }}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
            placeholder="Search ingredients..."
            className="w-full rounded-2xl border border-black/5 bg-white py-3.5 pl-12 pr-4 text-base text-text-primary shadow-sm outline-none transition-shadow placeholder:text-text-muted focus:border-pastel-green/50 focus:shadow-md"
          />
          {isSearching && (
            <div className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-pulse-soft rounded-full bg-pastel-green" />
          )}
        </div>

        {/* Autocomplete dropdown */}
        {showDropdown && suggestions.length > 0 && (
          <ul className="animate-slide-down absolute z-20 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-black/5 bg-white py-2 shadow-lg">
            {suggestions.map((suggestion, idx) => (
              <li key={suggestion.id}>
                <button
                  type="button"
                  onClick={() => selectIngredient(suggestion)}
                  onMouseEnter={() => setHighlightIndex(idx)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    highlightIndex === idx
                      ? "bg-pastel-green-light"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-full bg-gray-100">
                    {suggestion.image ? (
                      <Image
                        src={suggestion.image}
                        alt={suggestion.name}
                        fill
                        className="object-cover"
                        sizes="32px"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-sm">
                        🥗
                      </span>
                    )}
                  </div>
                  <span className="text-sm font-semibold capitalize text-text-primary">
                    {suggestion.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Selected ingredients */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {ingredients.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <span className="mb-3 text-4xl opacity-40">🥕</span>
            <p className="text-sm text-text-muted">
              Search and add ingredients you have in your kitchen
            </p>
          </div>
        ) : (
          ingredients.map((ingredient, index) => (
            <IngredientChip
              key={ingredient.id}
              ingredient={ingredient}
              index={index}
              onRemove={onRemove}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 space-y-4">
        {ingredients.length > 0 && (
          <div className="flex justify-center">
            <span className="rounded-chip bg-[#F5E6D3] px-4 py-1.5 text-xs font-semibold text-[#8B7355]">
              {ingredients.length} ingredient
              {ingredients.length !== 1 ? "s" : ""} selected
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onGenerate}
          disabled={ingredients.length === 0 || isGenerating}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pastel-green py-4 text-lg font-bold text-white shadow-md transition-all hover:bg-[#6BB36F] hover:shadow-lg active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-pastel-green disabled:hover:shadow-md"
        >
          {isGenerating ? (
            <>
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Generating...
            </>
          ) : (
            <>
              <span>✨</span>
              Generate Recipes
            </>
          )}
        </button>
      </div>
    </div>
  );
}
