import type { Metadata } from "next";
import { SavedRecipesPage } from "@/components/saved/saved-recipes-page";
import { requireUser } from "@/lib/auth";
import { getSavedRecipes } from "@/lib/data";
import { DEFAULT_AVATAR_URL } from "@/lib/image-map";

export const metadata: Metadata = {
  title: "Saved Recipes",
};

export default async function SavedPage() {
  const user = await requireUser();
  const savedRecipes = await getSavedRecipes(user.id);

  return <SavedRecipesPage savedRecipes={savedRecipes} avatarUrl={user.image ?? DEFAULT_AVATAR_URL} />;
}
