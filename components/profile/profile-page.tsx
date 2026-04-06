import Link from "next/link";
import { BottomNav } from "@/components/chrome/bottom-nav";
import { ProfileHeader } from "@/components/chrome/profile-header";
import { PageTransition } from "@/components/shared/page-transition";
import { MaterialIcon } from "@/components/shared/material-icon";
import { getImageUrl } from "@/lib/image-map";
import type { ActiveCookingSessionSnapshot, SavedRecipeCard } from "@/lib/types";

export function ProfilePage({
  avatarUrl,
  userName,
  mealsCooked,
  savedRecipes,
  dietTypeLabel,
  goalLabel,
  activeSession,
  previewRecipes,
}: {
  avatarUrl: string;
  userName: string;
  mealsCooked: number;
  savedRecipes: number;
  dietTypeLabel: string;
  goalLabel: string;
  activeSession: ActiveCookingSessionSnapshot | null;
  previewRecipes: SavedRecipeCard[];
}) {
  return (
    <>
      <ProfileHeader avatarUrl={avatarUrl} />
      <PageTransition className="pt-24 pb-32">
        <main className="mx-auto max-w-7xl px-6">
          <section className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-secondary-container px-3 py-1 text-[10px] font-bold uppercase tracking-[0.05em] text-on-secondary-container">
                <span className="h-1.5 w-1.5 rounded-full bg-primary-container animate-pulse" />
                Master Chef Level
              </div>
              <h2 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">
                {userName.split(" ").map((part) => (
                  <span key={part} className="block">
                    {part}
                  </span>
                ))}
              </h2>
              <div className="flex gap-10 pt-4">
                <div>
                  <p className="text-2xl font-bold text-primary">{mealsCooked}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Meals cooked</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{savedRecipes}</p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Saved recipes</p>
                </div>
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-4 md:w-auto">
              <div className="min-w-[160px] rounded-3xl bg-surface-container-low p-6">
                <MaterialIcon name="eco" className="mb-3 text-primary" />
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Diet type</p>
                <p className="font-bold">{dietTypeLabel}</p>
              </div>
              <div className="min-w-[160px] rounded-3xl bg-surface-container-low p-6">
                <MaterialIcon name="bolt" className="mb-3 text-primary" />
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.05em] text-on-surface-variant">Goals</p>
                <p className="font-bold">{goalLabel}</p>
              </div>
            </div>
          </section>

          <section className="mb-12">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">Continue Cooking</h3>
              <Link href={activeSession ? `/cook/${activeSession.id}` : "/pantry"} className="flex items-center gap-1 text-sm font-bold text-primary hover:underline">
                Last session
                <MaterialIcon name="arrow_forward_ios" className="text-sm" />
              </Link>
            </div>
            {activeSession ? (
              <Link href={`/cook/${activeSession.id}`} className="group relative block overflow-hidden rounded-3xl bg-surface-container-low">
                <div className="grid md:grid-cols-2">
                  <div className="relative h-64 md:h-80">
                    <img src={getImageUrl(activeSession.heroImageKey)} alt={activeSession.recipeTitle} className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container-low via-transparent to-transparent" />
                  </div>
                  <div className="flex flex-col justify-center p-8">
                    <div className="mb-4 flex gap-2">
                      <span className="rounded-lg bg-primary-container/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-container">Live Session</span>
                      <span className="rounded-lg bg-surface-container-highest px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                        {Math.max(1, Math.ceil(activeSession.remainingStepSeconds / 60))} min left
                      </span>
                    </div>
                    <h4 className="mb-4 text-3xl font-bold leading-tight">{activeSession.recipeTitle}</h4>
                    <p className="mb-8 line-clamp-2 text-on-surface-variant">{activeSession.recipeSummary}</p>
                    <div className="flex w-fit items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-primary-container px-8 py-4 font-bold text-on-primary shadow-lg">
                      <MaterialIcon name="play_circle" />
                      RESUME COOKING
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <Link href="/pantry" className="block rounded-3xl bg-surface-container-low p-8 text-on-surface-variant">
                Start a new session from your pantry to continue cooking here.
              </Link>
            )}
          </section>

          <section>
            <div className="mb-8 flex items-center justify-between">
              <h3 className="text-xl font-bold tracking-tight">Saved Recipes</h3>
              <Link href="/saved" className="flex gap-2">
                <span className="rounded-xl bg-surface-container-low p-2 text-on-surface-variant transition-colors hover:text-primary">
                  <MaterialIcon name="grid_view" />
                </span>
                <span className="rounded-xl bg-surface-container-low p-2 text-on-surface-variant transition-colors hover:text-primary">
                  <MaterialIcon name="filter_list" />
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {previewRecipes.map(({ recipe }) => (
                <Link key={recipe.id} href={`/recipe/${recipe.id}`} className="group overflow-hidden rounded-3xl bg-surface-container-low">
                  <div className="relative h-48 overflow-hidden">
                    <img src={getImageUrl(recipe.heroImageKey)} alt={recipe.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-background/60 text-primary backdrop-blur-md">
                      <MaterialIcon name="bookmark" filled />
                    </div>
                  </div>
                  <div className="p-5">
                    <h5 className="mb-2 text-lg font-bold">{recipe.title}</h5>
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                      <span className="flex items-center gap-1">
                        <MaterialIcon name="schedule" className="text-xs" /> {recipe.totalMinutes} mins
                      </span>
                      <span className="flex items-center gap-1">
                        <MaterialIcon name="star" className="text-xs" /> {recipe.matchScore}%
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </PageTransition>
      <BottomNav active="profile" />
    </>
  );
}
