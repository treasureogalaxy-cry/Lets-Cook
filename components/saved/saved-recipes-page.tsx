"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BottomNav } from "@/components/chrome/bottom-nav";
import { ProfileHeader } from "@/components/chrome/profile-header";
import { MaterialIcon } from "@/components/shared/material-icon";
import { PageTransition } from "@/components/shared/page-transition";
import { SaveRecipeButton } from "@/components/shared/save-recipe-button";
import { getImageUrl } from "@/lib/image-map";
import type { SavedRecipeCard } from "@/lib/types";

const sortModes = ["recent", "quickest", "highestProtein"] as const;
const filterModes = ["all", "vegan", "high-protein", "comfort"] as const;

export function SavedRecipesPage({ savedRecipes, avatarUrl }: { savedRecipes: SavedRecipeCard[]; avatarUrl: string }) {
  const [sortModeIndex, setSortModeIndex] = useState(0);
  const [filterModeIndex, setFilterModeIndex] = useState(0);

  const filteredRecipes = useMemo(() => {
    const filter = filterModes[filterModeIndex];
    const sorted = [...savedRecipes]
      .filter(({ recipe }) => {
        if (filter === "all") {
          return true;
        }
        const haystack = `${recipe.mood} ${recipe.tags.join(" ")}`.toLowerCase();
        return haystack.includes(filter.replace("-", " "));
      })
      .sort((left, right) => {
        const sort = sortModes[sortModeIndex];
        if (sort === "quickest") {
          return left.recipe.totalMinutes - right.recipe.totalMinutes;
        }
        if (sort === "highestProtein") {
          return right.recipe.nutrition.proteinGrams - left.recipe.nutrition.proteinGrams;
        }
        return new Date(right.savedAt).getTime() - new Date(left.savedAt).getTime();
      });

    return sorted;
  }, [filterModeIndex, savedRecipes, sortModeIndex]);

  return (
    <>
      <ProfileHeader avatarUrl={avatarUrl} />
      <PageTransition className="pt-24 pb-32">
        <main className="mx-auto max-w-7xl px-6">
          <section className="mb-12">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <span className="mb-2 block text-[10px] font-label uppercase tracking-[0.2em] text-amber-500">Your Collection</span>
                <h2 className="text-4xl font-extrabold tracking-tight text-on-surface md:text-5xl">Saved Recipes</h2>
                <p className="mt-4 max-w-md leading-relaxed text-on-surface-variant">
                  A curated selection of your favorite culinary inspirations, ready to be brought to life in your kitchen.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl bg-surface-container-high px-5 py-2.5 transition-colors hover:bg-surface-container-highest"
                  onClick={() => setFilterModeIndex((index) => (index + 1) % filterModes.length)}
                >
                  <MaterialIcon name="filter_list" className="text-sm" />
                  <span className="font-label text-sm uppercase tracking-wider">Filter</span>
                </button>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-xl bg-surface-container-high px-5 py-2.5 transition-colors hover:bg-surface-container-highest"
                  onClick={() => setSortModeIndex((index) => (index + 1) % sortModes.length)}
                >
                  <MaterialIcon name="sort" className="text-sm" />
                  <span className="font-label text-sm uppercase tracking-wider">Sort</span>
                </button>
              </div>
            </div>
          </section>

          {filteredRecipes.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredRecipes.map(({ recipe }) => (
                <div key={recipe.id} className="group relative overflow-hidden rounded-[2rem] bg-surface-container-low transition-all duration-500 hover:-translate-y-1">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img src={getImageUrl(recipe.heroImageKey)} alt={recipe.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-80" />
                    <div className="absolute right-4 top-4 z-10">
                      <SaveRecipeButton recipeId={recipe.id} initialSaved={recipe.saved} />
                    </div>
                  </div>
                  <div className="relative z-10 -mt-20 p-8">
                    <div className="mb-3 flex gap-2">
                      <span className="rounded-full bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-500">
                        {recipe.tags[0] ?? recipe.mood}
                      </span>
                      <span className="rounded-full bg-tertiary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-tertiary">
                        {recipe.totalMinutes} Min
                      </span>
                    </div>
                    <Link href={`/recipe/${recipe.id}`}>
                      <h3 className="mb-2 text-2xl font-bold text-on-surface transition-colors group-hover:text-amber-500">{recipe.title}</h3>
                    </Link>
                    <p className="mb-6 line-clamp-2 text-sm text-on-surface-variant">{recipe.summary}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <MaterialIcon name="bolt" className="text-sm text-amber-500" />
                        <span className="text-xs uppercase tracking-widest text-on-surface/60">{recipe.nutrition.calories} kcal</span>
                      </div>
                      <Link href={`/recipe/${recipe.id}`} className="rounded-lg bg-surface-container-highest p-2 text-amber-500">
                        <MaterialIcon name="arrow_forward" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-surface-container-low">
                <MaterialIcon name="auto_awesome" className="text-4xl text-on-surface-variant" />
              </div>
              <h3 className="mb-4 text-2xl font-bold text-on-surface">No saved recipes yet</h3>
              <p className="mx-auto mb-10 max-w-xs leading-relaxed text-on-surface-variant">
                Your culinary library is empty. Start exploring our curated collections to find your next meal.
              </p>
              <Link href="/" className="premium-gradient rounded-xl px-10 py-4 font-bold text-on-primary shadow-lg transition-transform hover:scale-105 active:scale-95">
                Explore Recipes
              </Link>
            </div>
          )}
        </main>
      </PageTransition>
      <BottomNav active="library" />
    </>
  );
}
