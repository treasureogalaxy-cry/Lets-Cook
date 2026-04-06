import "server-only";

import { prisma } from "@/lib/prisma";
import type {
  ActiveCookingSessionSnapshot,
  CookingStatusValue,
  RecipeCardData,
  RecipeStep,
  SavedRecipeCard,
  UserPreferenceSnapshot,
} from "@/lib/types";
import { safeJsonParse } from "@/lib/utils";

const DEFAULT_NUTRITION = {
  calories: 0,
  proteinGrams: 0,
  carbsGrams: 0,
  fatGrams: 0,
  fiberGrams: 0,
};

export async function ensureUserPreferences(userId: string) {
  try {
    return await prisma.userPreference.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : "";
    const isForeignKeyViolation = message.includes("foreign key constraint");
    if (isForeignKeyViolation) {
      throw new Error("Your session is out of date. Please sign in again.");
    }

    throw error;
  }
}

export function serializePreferences(preferences: Awaited<ReturnType<typeof ensureUserPreferences>>): UserPreferenceSnapshot {
  return {
    theme: preferences.theme === "LIGHT" ? "light" : "dark",
    dietPreferences: safeJsonParse(preferences.dietPreferences, [] as string[]),
    nutritionGoal: preferences.nutritionGoal,
    preferredMoods: safeJsonParse(preferences.preferredMoods, ["Balanced"] as string[]),
    pantryStaples: safeJsonParse(preferences.pantryStaples, [] as string[]),
    notificationsEnabled: preferences.notificationsEnabled,
    handsFreeMode: preferences.handsFreeMode,
    offlineCacheEnabled: preferences.offlineCacheEnabled,
  };
}

export function serializeRecipe(
  recipe: Awaited<ReturnType<typeof prisma.recipe.findUniqueOrThrow>>,
  saved = false,
): RecipeCardData {
  return {
    id: recipe.id,
    slug: recipe.slug,
    title: recipe.title,
    summary: recipe.summary,
    difficulty: recipe.difficulty,
    mood: recipe.mood,
    tags: safeJsonParse(recipe.tags, [] as string[]),
    whyThisMeal: recipe.whyThisMeal,
    efficiencyNote: recipe.efficiencyNote,
    bioSyncNote: recipe.bioSyncNote,
    quickCleanNote: recipe.quickCleanNote,
    pantryUsagePercent: recipe.pantryUsagePercent,
    matchScore: recipe.matchScore,
    servings: recipe.servings,
    prepMinutes: recipe.prepMinutes,
    cookMinutes: recipe.cookMinutes,
    totalMinutes: recipe.totalMinutes,
    pantryGap: safeJsonParse(recipe.pantryGap, [] as string[]),
    nutrition: safeJsonParse(recipe.nutrition, DEFAULT_NUTRITION),
    ingredients: safeJsonParse(recipe.ingredients, []),
    steps: safeJsonParse(recipe.steps, []),
    heroImageKey: recipe.heroImageKey,
    saved,
    updatedAt: recipe.updatedAt.toISOString(),
  };
}

export async function getSavedRecipeIds(userId: string) {
  const savedRecipes = await prisma.savedRecipe.findMany({
    where: { userId },
    select: { recipeId: true },
  });

  return new Set(savedRecipes.map((savedRecipe) => savedRecipe.recipeId));
}

export async function getRecipeWithSavedState(userId: string, recipeId: string) {
  const [recipe, savedRecipe] = await Promise.all([
    prisma.recipe.findUnique({ where: { id: recipeId } }),
    prisma.savedRecipe.findUnique({ where: { userId_recipeId: { userId, recipeId } } }),
  ]);

  if (!recipe) {
    return null;
  }

  return serializeRecipe(recipe, Boolean(savedRecipe));
}

export async function getSavedRecipes(userId: string, limit?: number): Promise<SavedRecipeCard[]> {
  const savedRecipes = await prisma.savedRecipe.findMany({
    where: { userId },
    include: { recipe: true },
    orderBy: { updatedAt: "desc" },
    ...(limit ? { take: limit } : {}),
  });

  return savedRecipes.map((savedRecipe) => ({
    recipe: serializeRecipe(savedRecipe.recipe, true),
    savedAt: savedRecipe.updatedAt.toISOString(),
  }));
}

export async function getLatestActiveSession(userId: string): Promise<ActiveCookingSessionSnapshot | null> {
  const session = await prisma.cookingSession.findFirst({
    where: {
      userId,
      status: {
        in: ["IN_PROGRESS", "PAUSED"],
      },
    },
    include: { recipe: true },
    orderBy: { updatedAt: "desc" },
  });

  if (!session) {
    return null;
  }

  return serializeActiveSession(session);
}

export function serializeActiveSession(
  session: Awaited<ReturnType<typeof prisma.cookingSession.findFirst>> & { recipe: NonNullable<Awaited<ReturnType<typeof prisma.recipe.findUnique>>> },
): ActiveCookingSessionSnapshot {
  const steps = safeJsonParse(session.recipe.steps, [] as RecipeStep[]);

  return {
    id: session.id,
    recipeId: session.recipeId,
    recipeTitle: session.recipe.title,
    recipeSummary: session.recipe.summary,
    heroImageKey: session.recipe.heroImageKey,
    currentStep: session.currentStep,
    totalSteps: steps.length,
    remainingStepSeconds: session.remainingStepSeconds,
    isPaused: session.isPaused,
    status: session.status as CookingStatusValue,
  };
}

export async function getProfileSummary(userId: string) {
  const [preferences, mealsCooked, savedRecipes, recentSessions] = await Promise.all([
    ensureUserPreferences(userId),
    prisma.cookingSession.count({ where: { userId, status: "COMPLETED" } }),
    prisma.savedRecipe.count({ where: { userId } }),
    prisma.cookingSession.count({ where: { userId, status: { in: ["IN_PROGRESS", "PAUSED"] } } }),
  ]);

  const dietPreferences = safeJsonParse(preferences.dietPreferences, [] as string[]);

  return {
    mealsCooked,
    savedRecipes,
    recentSessions,
    dietTypeLabel: dietPreferences[0] ?? "Balanced",
    goalLabel: preferences.nutritionGoal,
  };
}

export async function saveRecipeForUser(userId: string, recipeId: string, forceSaved?: boolean) {
  const existing = await prisma.savedRecipe.findUnique({
    where: {
      userId_recipeId: {
        userId,
        recipeId,
      },
    },
  });

  const shouldSave = forceSaved ?? !existing;

  if (shouldSave && !existing) {
    await prisma.savedRecipe.create({
      data: {
        userId,
        recipeId,
      },
    });
  }

  if (!shouldSave && existing) {
    await prisma.savedRecipe.delete({
      where: {
        userId_recipeId: {
          userId,
          recipeId,
        },
      },
    });
  }

  return shouldSave;
}

export async function startOrResumeCookingSession(userId: string, recipeId: string) {
  await saveRecipeForUser(userId, recipeId, true);

  const existing = await prisma.cookingSession.findFirst({
    where: {
      userId,
      recipeId,
      status: {
        in: ["IN_PROGRESS", "PAUSED"],
      },
    },
    include: { recipe: true },
    orderBy: { updatedAt: "desc" },
  });

  if (existing) {
    return serializeActiveSession(existing);
  }

  const recipe = await prisma.recipe.findUnique({ where: { id: recipeId } });
  if (!recipe) {
    throw new Error("Recipe not found.");
  }

  const steps = safeJsonParse(recipe.steps, [] as RecipeStep[]);
  const created = await prisma.cookingSession.create({
    data: {
      userId,
      recipeId,
      currentStep: 0,
      remainingStepSeconds: Math.max((steps[0]?.durationMinutes ?? 1) * 60, 60),
      isPaused: false,
      status: "IN_PROGRESS",
      progressPercent: steps.length > 0 ? 100 / steps.length : 0,
    },
    include: { recipe: true },
  });

  return serializeActiveSession(created);
}

export async function updateCookingSessionProgress(
  userId: string,
  sessionId: string,
  input: {
    currentStep?: number;
    remainingStepSeconds?: number;
    isPaused?: boolean;
    status?: CookingStatusValue;
  },
) {
  const session = await prisma.cookingSession.findFirst({
    where: { id: sessionId, userId },
    include: { recipe: true },
  });

  if (!session) {
    throw new Error("Cooking session not found.");
  }

  const steps = safeJsonParse(session.recipe.steps, [] as RecipeStep[]);
  const currentStep = Math.min(Math.max(input.currentStep ?? session.currentStep, 0), Math.max(steps.length - 1, 0));
  const status = input.status ?? (input.isPaused ? "PAUSED" : session.status);
  const progressPercent = steps.length === 0 ? 0 : ((currentStep + (status === "COMPLETED" ? 1 : 0)) / steps.length) * 100;

  const updated = await prisma.cookingSession.update({
    where: { id: sessionId },
    data: {
      currentStep,
      remainingStepSeconds: input.remainingStepSeconds ?? session.remainingStepSeconds,
      isPaused: input.isPaused ?? session.isPaused,
      status,
      progressPercent,
      completedAt: status === "COMPLETED" ? new Date() : null,
    },
    include: { recipe: true },
  });

  return serializeActiveSession(updated);
}
