import { BrandHeader } from "@/components/chrome/brand-header";
import { SaveRecipeButton } from "@/components/shared/save-recipe-button";
import { ThemeToggleButton } from "@/components/shared/theme-toggle-button";
import { StartCookingButton } from "@/components/recipe/start-cooking-button";
import { MaterialIcon } from "@/components/shared/material-icon";
import { PageTransition } from "@/components/shared/page-transition";
import { getImageUrl } from "@/lib/image-map";
import type { RecipeCardData } from "@/lib/types";

export function RecipeDetail({ recipe }: { recipe: RecipeCardData }) {
  return (
    <>
      <BrandHeader right={<ThemeToggleButton />} />
      <PageTransition>
        <main className="mb-32 bg-surface text-on-surface">
          <section className="relative h-[530px] w-full overflow-hidden md:h-[618px]">
            <img src={getImageUrl(recipe.heroImageKey)} alt={recipe.title} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
            <div className="absolute right-6 top-24 z-20">
              <SaveRecipeButton recipeId={recipe.id} initialSaved={recipe.saved} />
            </div>
          </section>

          <article className="relative z-10 mx-auto -mt-32 max-w-4xl px-6 pb-20">
            <div className="mb-12 text-center">
              <span className="mb-4 block text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
                Gourmet Selection
              </span>
              <h1 className="mb-6 font-headline text-4xl font-extrabold tracking-[-0.03em] md:text-6xl">{recipe.title}</h1>
              <div className="mt-8 flex flex-wrap justify-center gap-8 md:gap-12">
                <div className="flex flex-col items-center">
                  <span className="mb-1 text-xs uppercase tracking-widest text-on-surface-variant">Time</span>
                  <span className="text-xl font-medium">{recipe.totalMinutes} MIN</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="mb-1 text-xs uppercase tracking-widest text-on-surface-variant">Difficulty</span>
                  <span className="text-xl font-medium">{recipe.difficulty.toUpperCase()}</span>
                </div>
                <div className="flex flex-col items-center">
                  <span className="mb-1 text-xs uppercase tracking-widest text-on-surface-variant">Match</span>
                  <span className="text-xl font-medium text-primary">{recipe.matchScore}%</span>
                </div>
              </div>
            </div>

            <section className="mb-16">
              <div className="glass-card rounded-2xl border border-white/5 p-8">
                <div className="mb-6 flex items-start gap-4">
                  <MaterialIcon name="auto_awesome" filled className="text-3xl text-primary" />
                  <div>
                    <h2 className="mb-2 text-xl font-bold tracking-tight">Why this meal?</h2>
                    <p className="font-light italic leading-relaxed text-on-surface-variant">{recipe.whyThisMeal}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="rounded-xl bg-surface-container-high p-4">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-tighter text-primary">Bio-Sync</span>
                    <p className="text-sm">{recipe.bioSyncNote}</p>
                  </div>
                  <div className="rounded-xl bg-surface-container-high p-4">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-tighter text-primary">Pantry Match</span>
                    <p className="text-sm">Uses {recipe.pantryUsagePercent}% of what you already have.</p>
                  </div>
                  <div className="rounded-xl bg-surface-container-high p-4">
                    <span className="mb-1 block text-xs font-bold uppercase tracking-tighter text-primary">Quick Clean</span>
                    <p className="text-sm">{recipe.quickCleanNote}</p>
                  </div>
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="mb-8 border-b border-outline-variant/20 pb-4 text-2xl font-bold">Ingredients</h3>
                <ul className="space-y-6">
                  {recipe.ingredients.map((ingredient) => (
                    <li key={`${ingredient.name}-${ingredient.amount}`} className="group flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <span className="h-2 w-2 rounded-full bg-primary/40 transition-colors group-hover:bg-primary" />
                        <div>
                          <span className="text-lg font-medium">{ingredient.name}</span>
                          {ingredient.inPantry ? <p className="text-xs text-primary">Already in your pantry</p> : null}
                        </div>
                      </div>
                      <span className="text-on-surface-variant">{ingredient.amount}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-surface-container-low p-8">
                  <h3 className="mb-6 text-xl font-bold">Nutrition Per Serving</h3>
                  <div className="space-y-4">
                    {[
                      ["Calories", `${recipe.nutrition.calories} kcal`],
                      ["Protein", `${recipe.nutrition.proteinGrams}g`],
                      ["Net Carbs", `${recipe.nutrition.carbsGrams}g`],
                      ["Healthy Fats", `${recipe.nutrition.fatGrams}g`],
                      ["Fiber", `${recipe.nutrition.fiberGrams}g`],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-end justify-between border-b border-outline-variant/10 pb-2">
                        <span className="text-sm text-on-surface-variant">{label}</span>
                        <span className="text-xl font-bold">{value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex items-center gap-2 rounded-lg bg-tertiary-container/10 p-3 text-tertiary">
                    <MaterialIcon name="info" className="text-sm" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">AI Estimated Nutrition</span>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </main>
      </PageTransition>
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-surface via-surface to-transparent p-6">
        <div className="mx-auto max-w-4xl">
          <StartCookingButton recipeId={recipe.id} className="h-16 w-full" />
        </div>
      </div>
    </>
  );
}
