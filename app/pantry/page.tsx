import type { Metadata } from "next";
import { PantryPage } from "@/components/pantry/pantry-page";
import { requireUser } from "@/lib/auth";
import { ensureUserPreferences, serializePreferences } from "@/lib/data";
import { getCachedDiscovery } from "@/lib/recipe-engine";

export const metadata: Metadata = {
  title: "Pantry",
};

export default async function PantryRoute() {
  const user = await requireUser();
  const preferences = serializePreferences(await ensureUserPreferences(user.id));

  const initialResults =
    preferences.pantryStaples.length > 0
      ? await getCachedDiscovery({
          userId: user.id,
          ingredients: preferences.pantryStaples,
          timeBudget: "30",
          mood: preferences.preferredMoods[0] ?? "Balanced",
          preferences,
        })
      : null;

  return <PantryPage initialResults={initialResults} initialPreferences={preferences} />;
}
