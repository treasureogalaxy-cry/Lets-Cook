"use client";

import { useEffect } from "react";
import type { DiscoveryResponseData } from "@/lib/types";
import { useDiscoveryStore } from "@/store/discovery-store";
import { usePreferencesStore } from "@/store/preferences-store";

export function useDiscoveryResults({
  initialResults,
  initialIngredients,
}: {
  initialResults: DiscoveryResponseData | null;
  initialIngredients: string[];
}) {
  const ingredients = useDiscoveryStore((state) => state.ingredients);
  const timeBudget = useDiscoveryStore((state) => state.timeBudget);
  const mood = useDiscoveryStore((state) => state.mood);
  const results = useDiscoveryStore((state) => state.results);
  const loading = useDiscoveryStore((state) => state.loading);
  const error = useDiscoveryStore((state) => state.error);
  const hydrateIngredients = useDiscoveryStore((state) => state.hydrateIngredients);
  const applyResults = useDiscoveryStore((state) => state.applyResults);
  const setLoading = useDiscoveryStore((state) => state.setLoading);
  const setError = useDiscoveryStore((state) => state.setError);
  const setPantryStaples = usePreferencesStore((state) => state.setPantryStaples);

  useEffect(() => {
    hydrateIngredients(initialIngredients);
  }, [hydrateIngredients, initialIngredients]);

  useEffect(() => {
    if (initialResults && !results) {
      applyResults(initialResults);
    }
  }, [applyResults, initialResults, results]);

  useEffect(() => {
    if (ingredients.length === 0) {
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/recipes/discover", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ingredients, timeBudget, mood }),
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error ?? "Unable to discover recipes right now.");
        }

        applyResults(data);
        setPantryStaples(ingredients);
        void fetch("/api/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pantryStaples: ingredients }),
        });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        setError(error instanceof Error ? error.message : "Unable to discover recipes right now.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [applyResults, ingredients, mood, setError, setLoading, setPantryStaples, timeBudget]);

  return {
    ingredients,
    timeBudget,
    mood,
    results,
    loading,
    error,
  };
}
