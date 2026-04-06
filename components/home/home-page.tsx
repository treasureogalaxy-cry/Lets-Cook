"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BottomNav } from "@/components/chrome/bottom-nav";
import { BrandHeader } from "@/components/chrome/brand-header";
import { DiscoveryLoadingGrid } from "@/components/shared/discovery-loading-grid";
import { MaterialIcon } from "@/components/shared/material-icon";
import { PageTransition } from "@/components/shared/page-transition";
import { SaveRecipeButton } from "@/components/shared/save-recipe-button";
import { ThemeToggleButton } from "@/components/shared/theme-toggle-button";
import { GOAL_OPTIONS, MOOD_FILTER_OPTIONS, TIME_FILTER_OPTIONS } from "@/lib/constants";
import { getImageUrl } from "@/lib/image-map";
import type { ActiveCookingSessionSnapshot, DiscoveryResponseData, SavedRecipeCard, UserPreferenceSnapshot } from "@/lib/types";
import { cn, formatMinutes } from "@/lib/utils";
import { useDiscoveryResults } from "@/hooks/use-discovery-results";
import { useDiscoveryStore } from "@/store/discovery-store";
import { usePreferencesStore } from "@/store/preferences-store";

function FilterPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors",
        active ? "bg-surface-container-highest text-primary" : "bg-surface-container-low text-on-surface-variant hover:text-on-surface",
      )}
    >
      {children}
    </button>
  );
}

export function HomePage({
  initialResults,
  initialPreferences,
  activeSession,
  libraryPreview,
}: {
  initialResults: DiscoveryResponseData | null;
  initialPreferences: UserPreferenceSnapshot;
  activeSession: ActiveCookingSessionSnapshot | null;
  libraryPreview: SavedRecipeCard[];
}) {
  const hydratePreferences = usePreferencesStore((state) => state.hydrateFromServer);
  const setTimeBudget = useDiscoveryStore((state) => state.setTimeBudget);
  const setMood = useDiscoveryStore((state) => state.setMood);
  const { ingredients, timeBudget, mood, results, loading, error } = useDiscoveryResults({
    initialResults,
    initialIngredients: initialPreferences.pantryStaples,
  });

  useEffect(() => {
    hydratePreferences(initialPreferences);
  }, [hydratePreferences, initialPreferences]);

  const leadRecipe = results?.recipes[0];
  const supportRecipe = results?.recipes[1];
  const pantryRecipe = results?.recipes[2];

  return (
    <>
      <BrandHeader right={<ThemeToggleButton />} />
      <PageTransition className="pt-24 pb-32">
        <main className="mx-auto max-w-5xl space-y-12 px-6">
          <section className="space-y-4">
            <h2 className="max-w-md font-headline text-4xl font-extrabold leading-tight tracking-[-0.02em] md:text-5xl">
              What should you eat today?
            </h2>
            <p className="max-w-sm text-lg font-medium text-on-surface-variant opacity-80">
              Your pantry is ready. Your schedule is clear. Let&apos;s find the perfect match.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap gap-2">
                {TIME_FILTER_OPTIONS.map((option) => (
                  <FilterPill key={option.value} active={timeBudget === option.value} onClick={() => setTimeBudget(option.value)}>
                    {option.label}
                  </FilterPill>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {MOOD_FILTER_OPTIONS.map((option) => (
                  <FilterPill key={option.value} active={mood === option.value} onClick={() => setMood(option.value)}>
                    {option.label}
                  </FilterPill>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {ingredients.length > 0 ? (
                  ingredients.map((ingredient) => (
                    <Link
                      key={ingredient}
                      href="/pantry"
                      className="rounded-full bg-surface-container-highest px-4 py-2 text-sm font-medium text-on-surface"
                    >
                      {ingredient}
                    </Link>
                  ))
                ) : (
                  <Link href="/pantry" className="rounded-full bg-surface-container-low px-4 py-2 text-sm font-medium text-primary">
                    Add ingredients
                  </Link>
                )}
              </div>
            </div>
          </section>

          <section className="group">
            {activeSession ? (
              <Link
                href={`/cook/${activeSession.id}`}
                className="relative flex flex-col items-center gap-8 overflow-hidden rounded-xl border border-white/5 bg-surface-container-high p-6 transition-all duration-300 hover:bg-surface-container-highest md:flex-row md:p-8"
              >
                <div className="h-48 w-full shrink-0 overflow-hidden rounded-lg md:w-48">
                  <img
                    src={getImageUrl(activeSession.heroImageKey)}
                    alt={activeSession.recipeTitle}
                    className="h-full w-full object-cover grayscale-[0.2] transition-all duration-500 group-hover:grayscale-0"
                  />
                </div>
                <div className="flex-1 space-y-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-primary">Resume Session</span>
                    <h3 className="text-2xl font-bold tracking-tight">{activeSession.recipeTitle}</h3>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col">
                      <span className="text-xs text-on-surface-variant">Step</span>
                      <span className="font-bold">
                        {activeSession.currentStep + 1} of {activeSession.totalSteps}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs text-on-surface-variant">Time Left</span>
                      <span className="font-bold">{Math.max(1, Math.ceil(activeSession.remainingStepSeconds / 60))} mins</span>
                    </div>
                  </div>
                  <div className="w-full rounded-lg bg-gradient-to-r from-primary to-primary-container px-8 py-3 text-center text-sm font-bold text-on-primary md:w-auto md:inline-flex">
                    Continue Cooking
                  </div>
                </div>
              </Link>
            ) : (
              <Link
                href="/pantry"
                className="relative flex flex-col items-center gap-8 overflow-hidden rounded-xl border border-white/5 bg-surface-container-high p-6 transition-all duration-300 hover:bg-surface-container-highest md:flex-row md:p-8"
              >
                <div className="flex h-48 w-full items-center justify-center rounded-lg bg-surface-container-low md:w-48">
                  <MaterialIcon name="soup_kitchen" className="text-6xl text-primary" />
                </div>
                <div className="space-y-4">
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-primary">Ready When You Are</span>
                  <h3 className="text-2xl font-bold tracking-tight">Start a new cooking session from your pantry.</h3>
                  <p className="text-sm text-on-surface-variant">Generate recipes with Gemini, save your favorites, and jump straight into cook mode.</p>
                </div>
              </Link>
            )}
          </section>

          <section className="space-y-8">
            <div className="flex items-end justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-bold uppercase tracking-widest text-primary-container">AI Recommendations</h4>
                <p className="text-sm text-on-surface-variant">
                  Smart suggestions based on your available time, pantry, and goal of {initialPreferences.nutritionGoal || GOAL_OPTIONS[0]}.
                </p>
              </div>
              {results ? <span className="text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">{results.potentialMealCount} live matches</span> : null}
            </div>

            {ingredients.length === 0 ? (
              <section className="flex flex-col items-center space-y-8 rounded-[2rem] border border-outline-variant/10 bg-surface-container-low/50 p-12 text-center">
                <div className="grid grid-cols-3 gap-4 opacity-20">
                  <MaterialIcon name="egg" className="text-5xl" />
                  <MaterialIcon name="nutrition" className="text-5xl" />
                  <MaterialIcon name="liquor" className="text-5xl" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold">Your pantry is empty</h3>
                  <p className="max-w-md text-on-surface-variant">
                    Add ingredients you have on hand to unlock AI-powered recipe suggestions tailored to your kitchen.
                  </p>
                </div>
                <Link href="/pantry" className="premium-gradient flex items-center gap-3 rounded-xl px-10 py-4 font-bold text-on-primary">
                  <MaterialIcon name="add_circle" filled />
                  Scan Ingredients
                </Link>
              </section>
            ) : loading && !results ? (
              <DiscoveryLoadingGrid />
            ) : error && !results ? (
              <div className="rounded-[2rem] bg-error/10 p-6 text-error">{error}</div>
            ) : leadRecipe && supportRecipe && pantryRecipe && results ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                <div className="relative md:col-span-8 rounded-xl border border-white/5 bg-surface-container-low p-8">
                  <div className="absolute right-6 top-6">
                    <SaveRecipeButton recipeId={leadRecipe.id} initialSaved={leadRecipe.saved} />
                  </div>
                  <Link href={`/recipe/${leadRecipe.id}`} className="flex h-full flex-col justify-between space-y-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-4">
                        <div className="inline-flex rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-on-secondary-container">
                          Best Value
                        </div>
                        <h3 className="max-w-xl text-3xl font-bold leading-tight">{leadRecipe.title}</h3>
                      </div>
                      <MaterialIcon name="auto_awesome" className="text-4xl text-primary-container" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="rounded-lg border border-white/5 bg-surface-container-highest p-4">
                        <span className="mb-1 block text-xs font-medium text-on-surface-variant">Why this meal?</span>
                        <p className="text-sm font-bold leading-relaxed text-on-surface">{leadRecipe.whyThisMeal}</p>
                      </div>
                      <div className="rounded-lg border border-white/5 bg-surface-container-highest p-4">
                        <span className="mb-1 block text-xs font-medium text-on-surface-variant">Efficiency</span>
                        <p className="text-sm font-bold leading-relaxed text-on-surface">{leadRecipe.efficiencyNote}</p>
                      </div>
                    </div>
                  </Link>
                </div>

                <div className="relative flex flex-col justify-between rounded-xl border border-white/5 bg-surface-container-low p-6 md:col-span-4">
                  <div className="absolute right-6 top-6">
                    <SaveRecipeButton recipeId={supportRecipe.id} initialSaved={supportRecipe.saved} />
                  </div>
                  <Link href={`/recipe/${supportRecipe.id}`} className="flex h-full flex-col justify-between">
                    <div className="space-y-4">
                      <div className="h-40 w-full overflow-hidden rounded-lg">
                        <img src={getImageUrl(supportRecipe.heroImageKey)} alt={supportRecipe.title} className="h-full w-full object-cover" />
                      </div>
                      <h4 className="text-xl font-bold tracking-tight">{supportRecipe.title}</h4>
                      <p className="text-xs leading-relaxed text-on-surface-variant">{supportRecipe.summary}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4">
                      <span className="text-sm font-bold">{formatMinutes(supportRecipe.totalMinutes)}</span>
                      <MaterialIcon name="arrow_forward" className="text-primary-container" />
                    </div>
                  </Link>
                </div>

                <div className="md:col-span-12 rounded-xl border border-white/5 bg-surface-container-low p-6">
                  <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10">
                        <MaterialIcon name="kitchen" className="text-primary" />
                      </div>
                      <div>
                        <h4 className="font-bold">{results.pantryInsight.title}</h4>
                        <p className="text-xs text-on-surface-variant">{results.pantryInsight.description}</p>
                      </div>
                    </div>
                    <Link href={`/recipe/${pantryRecipe.id}`} className="rounded-lg bg-surface-container-highest px-6 py-3 text-sm font-bold text-primary transition-opacity hover:opacity-80">
                      {results.pantryInsight.cta}
                    </Link>
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h4 className="text-xl font-bold">From your Library</h4>
              <Link href="/saved" className="text-xs font-bold uppercase tracking-widest text-on-surface-variant transition-colors hover:text-primary">
                See All
              </Link>
            </div>
            {libraryPreview.length > 0 ? (
              <div className="scrollbar-hide flex gap-6 overflow-x-auto pb-4">
                {libraryPreview.map(({ recipe }) => (
                  <Link key={recipe.id} href={`/recipe/${recipe.id}`} className="min-w-[280px] space-y-3">
                    <div className="aspect-[4/5] overflow-hidden rounded-xl bg-surface-container-low">
                      <img src={getImageUrl(recipe.heroImageKey)} alt={recipe.title} className="h-full w-full object-cover opacity-80 transition-opacity duration-500 hover:opacity-100" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-tighter text-primary-container">{recipe.tags[0] ?? recipe.mood}</p>
                      <h5 className="font-bold">{recipe.title}</h5>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] bg-surface-container-low p-8 text-on-surface-variant">
                Save a recipe from the recommendation deck to build your library.
              </div>
            )}
          </section>
        </main>
      </PageTransition>
      <BottomNav active="curate" />
    </>
  );
}
