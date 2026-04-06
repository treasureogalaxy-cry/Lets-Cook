"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { DiscoveryResponseData, RecipeCardData } from "@/lib/types";
import { uniqueStrings } from "@/lib/utils";

type DiscoveryStore = {
  ingredients: string[];
  timeBudget: string;
  mood: string;
  loading: boolean;
  error: string | null;
  results: DiscoveryResponseData | null;
  setTimeBudget: (value: string) => void;
  setMood: (value: string) => void;
  hydrateIngredients: (values: string[]) => void;
  addIngredient: (value: string) => void;
  removeIngredient: (value: string) => void;
  clearIngredients: () => void;
  setLoading: (value: boolean) => void;
  setError: (value: string | null) => void;
  applyResults: (value: DiscoveryResponseData) => void;
  upsertRecipeSavedState: (recipeId: string, saved: boolean) => void;
};

const emptyResults: DiscoveryResponseData = {
  potentialMealCount: 0,
  pairings: [],
  pantryInsight: {
    title: "Your pantry is empty",
    description: "Add ingredients to unlock live recipe suggestions tailored to your kitchen.",
    cta: "Scan Ingredients",
  },
  recipes: [],
};

function updateSavedState(recipes: RecipeCardData[], recipeId: string, saved: boolean) {
  return recipes.map((recipe) =>
    recipe.id === recipeId
      ? {
          ...recipe,
          saved,
        }
      : recipe,
  );
}

export const useDiscoveryStore = create<DiscoveryStore>()(
  persist(
    (set, get) => ({
      ingredients: [],
      timeBudget: "30",
      mood: "Balanced",
      loading: false,
      error: null,
      results: null,
      setTimeBudget(value) {
        set({ timeBudget: value });
      },
      setMood(value) {
        set({ mood: value });
      },
      hydrateIngredients(values) {
        if (get().ingredients.length === 0 && values.length > 0) {
          set({ ingredients: uniqueStrings(values) });
        }
      },
      addIngredient(value) {
        set({ ingredients: uniqueStrings([...get().ingredients, value]) });
      },
      removeIngredient(value) {
        set({ ingredients: get().ingredients.filter((ingredient) => ingredient !== value) });
      },
      clearIngredients() {
        set({ ingredients: [], results: emptyResults, error: null });
      },
      setLoading(value) {
        set({ loading: value });
      },
      setError(value) {
        set({ error: value });
      },
      applyResults(value) {
        set({ results: value, error: null });
      },
      upsertRecipeSavedState(recipeId, saved) {
        const results = get().results;
        if (!results) {
          return;
        }

        set({
          results: {
            ...results,
            recipes: updateSavedState(results.recipes, recipeId, saved),
          },
        });
      },
    }),
    {
      name: "letscook-discovery",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        ingredients: state.ingredients,
        timeBudget: state.timeBudget,
        mood: state.mood,
      }),
    },
  ),
);
