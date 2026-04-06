import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeDetail } from "@/components/recipe/recipe-detail";
import { requireUser } from "@/lib/auth";
import { getRecipeWithSavedState } from "@/lib/data";

export const metadata: Metadata = {
  title: "Recipe",
};

export default async function RecipePage({
  params,
}: {
  params: Promise<{ recipeId: string }>;
}) {
  const user = await requireUser();
  const { recipeId } = await params;
  const recipe = await getRecipeWithSavedState(user.id, recipeId);

  if (!recipe) {
    notFound();
  }

  return <RecipeDetail recipe={recipe} />;
}
