import type { Metadata } from "next";
import { HomePage } from "@/components/home/home-page";
import { requireUser } from "@/lib/auth";
import { ensureUserPreferences, getLatestActiveSession, getSavedRecipes, serializePreferences } from "@/lib/data";
import { getCachedDiscovery } from "@/lib/recipe-engine";

export const metadata: Metadata = {
  title: "Home",
};

export default async function HomeRoute() {
  const user = await requireUser();
  const preferences = serializePreferences(await ensureUserPreferences(user.id));

  const [initialResults, activeSession, libraryPreview] = await Promise.all([
    preferences.pantryStaples.length > 0
      ? getCachedDiscovery({
          userId: user.id,
          ingredients: preferences.pantryStaples,
          timeBudget: "30",
          mood: preferences.preferredMoods[0] ?? "Balanced",
          preferences,
        })
      : Promise.resolve(null),
    getLatestActiveSession(user.id),
    getSavedRecipes(user.id, 5),
  ]);

  return (
    <HomePage
      initialResults={initialResults}
      initialPreferences={preferences}
      activeSession={activeSession}
      libraryPreview={libraryPreview}
    />
  );
}
