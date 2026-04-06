"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav } from "@/components/chrome/bottom-nav";
import { BrandHeader } from "@/components/chrome/brand-header";
import { DiscoveryLoadingGrid } from "@/components/shared/discovery-loading-grid";
import { MaterialIcon } from "@/components/shared/material-icon";
import { PageTransition } from "@/components/shared/page-transition";
import { ThemeToggleButton } from "@/components/shared/theme-toggle-button";
import { getImageUrl } from "@/lib/image-map";
import type { DiscoveryResponseData, UserPreferenceSnapshot } from "@/lib/types";
import { titleCase } from "@/lib/utils";
import { useDiscoveryResults } from "@/hooks/use-discovery-results";
import { useDiscoveryStore } from "@/store/discovery-store";
import { usePreferencesStore } from "@/store/preferences-store";

export function PantryPage({
  initialResults,
  initialPreferences,
}: {
  initialResults: DiscoveryResponseData | null;
  initialPreferences: UserPreferenceSnapshot;
}) {
  const hydratePreferences = usePreferencesStore((state) => state.hydrateFromServer);
  const addIngredient = useDiscoveryStore((state) => state.addIngredient);
  const removeIngredient = useDiscoveryStore((state) => state.removeIngredient);
  const { ingredients, results, loading, error } = useDiscoveryResults({
    initialResults,
    initialIngredients: initialPreferences.pantryStaples,
  });
  const [query, setQuery] = useState("");

  useEffect(() => {
    hydratePreferences(initialPreferences);
  }, [hydratePreferences, initialPreferences]);

  function commitIngredient(value: string) {
    const normalized = titleCase(value.trim());
    if (!normalized) {
      return;
    }
    addIngredient(normalized);
    setQuery("");
  }

  const pairings = results?.pairings.slice(0, 2) ?? [];
  const potentialCount = results?.potentialMealCount ?? 0;

  return (
    <>
      <BrandHeader right={<ThemeToggleButton />} />
      <PageTransition className="pt-24 pb-32">
        <main className="mx-auto max-w-2xl px-6">
          <section className="mb-12">
            <h2 className="mb-3 text-4xl font-bold tracking-[-0.02em] text-on-surface">What&apos;s in your pantry?</h2>
            <p className="leading-relaxed text-on-surface-variant">Add ingredients to discover recipes you can make right now.</p>
          </section>

          <section className="space-y-8">
            <div className="group relative">
              <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
                <MaterialIcon name="search" className="text-outline" />
              </div>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === ",") {
                    event.preventDefault();
                    commitIngredient(query);
                  }
                }}
                onBlur={() => {
                  if (query.trim()) {
                    commitIngredient(query);
                  }
                }}
                className="h-14 w-full rounded-xl border-none bg-surface-container-low pl-12 pr-4 text-on-surface transition-all placeholder:text-outline focus:ring-1 focus:ring-primary-container"
                placeholder="Search for ingredients..."
                type="text"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {ingredients.map((ingredient) => (
                <div key={ingredient} className="group flex items-center gap-2 rounded-full bg-surface-container-highest px-4 py-2">
                  <span className="text-sm font-medium">{ingredient}</span>
                  <button type="button" onClick={() => removeIngredient(ingredient)}>
                    <MaterialIcon name="close" className="cursor-pointer text-sm text-outline transition-colors hover:text-primary" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-surface-container-low/50 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary-container/30">
                  <MaterialIcon name="auto_awesome" className="text-secondary-fixed-dim" />
                </div>
                <div>
                  <p className="text-sm font-bold uppercase tracking-widest text-outline">Recipe Potential</p>
                  <p className="text-2xl font-bold text-on-surface">
                    {loading ? "..." : potentialCount} <span className="text-lg font-medium text-on-surface-variant">potential meals</span>
                  </p>
                </div>
              </div>
              <MaterialIcon name="trending_up" className="text-primary" />
            </div>

            {loading && !results ? <DiscoveryLoadingGrid /> : null}
            {error ? <div className="rounded-2xl bg-error/10 p-4 text-sm text-error">{error}</div> : null}

            {pairings.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-outline">Common Pairings</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {pairings.map((pairing) => (
                    <button
                      key={pairing.name}
                      type="button"
                      onClick={() => addIngredient(pairing.name)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/5 bg-surface-container-low text-left transition-colors hover:bg-surface-container"
                    >
                      <img src={getImageUrl(pairing.imageKey)} alt={pairing.name} className="absolute inset-0 h-full w-full object-cover opacity-40 transition-opacity group-hover:opacity-60" />
                      <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                        <span className="font-semibold text-on-surface">{pairing.name}</span>
                        <MaterialIcon name="add_circle" className="scale-0 text-primary-container transition-transform group-hover:scale-100" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          <div className="mt-16 text-center">
            <Link
              href="/"
              className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-primary to-primary-container px-8 py-5 text-lg font-bold text-on-primary shadow-[0_8px_30px_rgb(245,158,11,0.2)] transition-all hover:shadow-[0_8px_40px_rgb(245,158,11,0.4)] active:scale-[0.98]"
            >
              View {potentialCount || ingredients.length || 0} Results
            </Link>
            <p className="mt-4 text-xs font-medium uppercase tracking-[0.15em] text-outline">Refine your pantry for better matches</p>
          </div>
        </main>
      </PageTransition>
      <BottomNav active="pantry" />
    </>
  );
}
