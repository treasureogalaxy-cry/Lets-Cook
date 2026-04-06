import "server-only";

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { discoverySchema, rawDiscoverySchema, type GeneratedDiscovery, type RawGeneratedDiscovery } from "@/lib/ai-schemas";
import { ensureUserPreferences, getSavedRecipeIds, serializePreferences, serializeRecipe } from "@/lib/data";
import { getGeminiApiKey } from "@/lib/env";
import { getImageForRecipe } from "@/lib/image-map";
import { prisma } from "@/lib/prisma";
import { createStableHash } from "@/lib/server-utils";
import type { DiscoveryResponseData, PairingSuggestion, UserPreferenceSnapshot } from "@/lib/types";
import { safeJsonParse, slugify, uniqueStrings } from "@/lib/utils";

interface DiscoverRecipesInput {
  userId: string;
  ingredients: string[];
  timeBudget: string;
  mood: string;
  preferences?: UserPreferenceSnapshot;
}

interface DiscoveryCachePayload {
  potentialMealCount: number;
  pairings: PairingSuggestion[];
  pantryInsight: DiscoveryResponseData["pantryInsight"];
  recipeIds: string[];
}

const DISCOVERY_GENERATION_ATTEMPTS = 2;
const DISCOVERY_MODEL_CANDIDATES = ["gemini-1.5-flash", "gemini-2.5-flash", "gemini-2.0-flash"] as const;

function clampString(value: string, max: number) {
  return value.trim().slice(0, max).trim();
}

function normalizeGeneratedDiscovery(value: RawGeneratedDiscovery): GeneratedDiscovery {
  return discoverySchema.parse({
    potentialMealCount: value.potentialMealCount,
    pairings: value.pairings.slice(0, 4).map((pairing) => ({
      name: clampString(pairing.name, 60),
      rationale: clampString(pairing.rationale, 180),
    })),
    pantryInsight: {
      title: clampString(value.pantryInsight.title, 60),
      description: clampString(value.pantryInsight.description, 240),
      cta: clampString(value.pantryInsight.cta, 40),
    },
    recipes: value.recipes.map((recipe) => {
      const normalizedIngredients = recipe.ingredients.slice(0, 16).map((ingredient) => ({
        name: clampString(ingredient.name, 80),
        amount: clampString(ingredient.amount, 40),
        inPantry: ingredient.inPantry,
        ...(ingredient.notes ? { notes: clampString(ingredient.notes, 160) } : {}),
      }));
      const fallbackIngredient = normalizedIngredients[0]?.name ?? clampString(recipe.pantryGap[0] ?? "Sea salt", 60);

      return {
        title: clampString(recipe.title, 80),
        summary: clampString(recipe.summary, 260),
        difficulty: recipe.difficulty,
        mood: clampString(recipe.mood, 40),
        tags: recipe.tags.slice(0, 5).map((tag) => clampString(tag, 24)),
        whyThisMeal: clampString(recipe.whyThisMeal, 360),
        efficiencyNote: clampString(recipe.efficiencyNote, 160),
        bioSyncNote: clampString(recipe.bioSyncNote, 180),
        quickCleanNote: clampString(recipe.quickCleanNote, 160),
        pantryUsagePercent: recipe.pantryUsagePercent,
        matchScore: recipe.matchScore,
        servings: recipe.servings,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
        totalMinutes: recipe.totalMinutes,
        pantryGap: recipe.pantryGap.slice(0, 4).map((item) => clampString(item, 80)),
        nutrition: recipe.nutrition,
        ingredients: normalizedIngredients,
        steps: recipe.steps.slice(0, 10).map((step) => {
          const normalizedUsesIngredients = step.usesIngredients
            .slice(0, 4)
            .map((ingredient) => clampString(ingredient, 60))
            .filter(Boolean);

          return {
            title: clampString(step.title, 60),
            instruction: clampString(step.instruction, 260),
            durationMinutes: step.durationMinutes,
            cue: clampString(step.cue, 100),
            usesIngredients: normalizedUsesIngredients.length > 0 ? normalizedUsesIngredients : [fallbackIngredient],
          };
        }),
      };
    }),
  });
}

function buildCacheKey(input: DiscoverRecipesInput) {
  return createStableHash({
    userId: input.userId,
    ingredients: uniqueStrings(input.ingredients.map((ingredient) => ingredient.toLowerCase())).sort(),
    timeBudget: input.timeBudget,
    mood: input.mood,
    preferences: input.preferences,
  });
}

function buildPrompt(input: DiscoverRecipesInput & { preferences: UserPreferenceSnapshot }) {
  return [
    "You are the culinary decision engine for LETSCOOK.",
    "Create exactly three premium but practical recipe recommendations for a home cook.",
    "Return valid JSON that matches the provided schema exactly.",
    `Pantry ingredients: ${input.ingredients.join(", ")}`,
    `Maximum total time: ${input.timeBudget} minutes.`,
    `Requested mood: ${input.mood}.`,
    `Diet preferences: ${input.preferences.dietPreferences.join(", ") || "None"}.`,
    `Nutrition goal: ${input.preferences.nutritionGoal}.`,
    `Preferred moods: ${input.preferences.preferredMoods.join(", ") || "Balanced"}.`,
    "Rules:",
    "- Use the pantry aggressively and keep pantryGap to four missing items or fewer.",
    "- Recipes must be realistic, non-fictional, and feasible for a real kitchen.",
    "- Keep copy concise, vivid, and premium.",
    "- Every step must include a sensory cue.",
    "- totalMinutes should be close to prepMinutes + cookMinutes.",
    "- Nutrition values should be realistic estimates per serving.",
    "- Pairings should be ingredients that naturally extend the pantry list.",
    "- summary must stay under 2 short sentences.",
    "- whyThisMeal must stay under 3 short sentences.",
    "- efficiencyNote, bioSyncNote, and quickCleanNote must each be 1 concise sentence.",
    "- tags should be 2 to 5 short labels.",
    "- pantryInsight.description must be concise and under 2 short sentences.",
    "- pairings.rationale must be concise and under 20 words.",
  ].join("\n");
}

async function generateDiscoveryObject(prompt: string): Promise<RawGeneratedDiscovery> {
  let lastError: unknown;
  const attemptedModels: string[] = [];

  for (const modelName of DISCOVERY_MODEL_CANDIDATES) {
    attemptedModels.push(modelName);

    for (let attempt = 1; attempt <= DISCOVERY_GENERATION_ATTEMPTS; attempt += 1) {
      try {
        const result = await generateObject({
          model: google(modelName),
          schema: rawDiscoverySchema,
          schemaName: "recipe_discovery_response",
          schemaDescription: "A strict JSON payload with three concise recipe recommendations, pantry insights, and pairing suggestions.",
          prompt:
            attempt === 1
              ? prompt
              : `${prompt}\nImportant: Return ONLY valid JSON for the exact schema. No markdown, no explanations, no extra keys.`,
          temperature: 0.4,
        });

        return result.object as RawGeneratedDiscovery;
      } catch (error) {
        lastError = error;
        const message = error instanceof Error ? error.message.toLowerCase() : "";
        const quotaExceeded = message.includes("quota exceeded")
          || message.includes("rate limit")
          || message.includes("resource exhausted");
        if (quotaExceeded) {
          throw new Error(
            error instanceof Error
              ? `Gemini quota limit reached. ${error.message}`
              : "Gemini quota limit reached. Please retry later.",
          );
        }

        const modelUnavailable = message.includes("is not found for api version")
          || message.includes("is not supported for generatecontent")
          || message.includes("unknown model")
          || message.includes("model not found");

        if (modelUnavailable) {
          break;
        }
      }
    }
  }

  const reason = lastError instanceof Error ? lastError.message : "Unknown model error.";
  throw new Error(`Gemini recipe generation failed after trying ${attemptedModels.join(", ")}: ${reason}`);
}

async function hydrateDiscoveryFromPayload(userId: string, payload: DiscoveryCachePayload): Promise<DiscoveryResponseData | null> {
  const [savedIds, recipes] = await Promise.all([
    getSavedRecipeIds(userId),
    prisma.recipe.findMany({
      where: {
        id: {
          in: payload.recipeIds,
        },
      },
    }),
  ]);

  const recipeMap = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const orderedRecipes = payload.recipeIds.map((recipeId) => recipeMap.get(recipeId)).filter(Boolean);

  if (orderedRecipes.length !== payload.recipeIds.length) {
    return null;
  }

  return {
    potentialMealCount: payload.potentialMealCount,
    pairings: payload.pairings,
    pantryInsight: payload.pantryInsight,
    recipes: orderedRecipes.map((recipe) => serializeRecipe(recipe!, savedIds.has(recipe!.id))),
  };
}

export async function getCachedDiscovery(input: DiscoverRecipesInput) {
  if (input.ingredients.length === 0) {
    return null;
  }

  const preferences = input.preferences ?? serializePreferences(await ensureUserPreferences(input.userId));
  const key = buildCacheKey({ ...input, preferences });
  const cache = await prisma.suggestionCache.findUnique({ where: { key } });

  if (!cache) {
    return null;
  }

  const payload = safeJsonParse<DiscoveryCachePayload | null>(cache.responseJson, null);
  if (!payload) {
    return null;
  }

  return hydrateDiscoveryFromPayload(input.userId, payload);
}

export async function discoverRecipes(input: DiscoverRecipesInput): Promise<DiscoveryResponseData> {
  const normalizedIngredients = uniqueStrings(input.ingredients);
  const preferences = input.preferences ?? serializePreferences(await ensureUserPreferences(input.userId));
  const key = buildCacheKey({ ...input, ingredients: normalizedIngredients, preferences });

  const cached = await getCachedDiscovery({ ...input, ingredients: normalizedIngredients, preferences });
  if (cached) {
    return cached;
  }

  if (!getGeminiApiKey()) {
    throw new Error("Add GOOGLE_GENERATIVE_AI_API_KEY to enable Gemini recipe generation.");
  }

  const generated = normalizeGeneratedDiscovery(
    await generateDiscoveryObject(buildPrompt({ ...input, ingredients: normalizedIngredients, preferences })),
  );
  const savedIds = await getSavedRecipeIds(input.userId);
  const storedRecipes = [];

  for (const [index, recipe] of generated.recipes.entries()) {
    const heroImageKey = getImageForRecipe(recipe.title, recipe.tags);
    const generationKey = `${key}-${index}`;
    const slug = `${slugify(recipe.title)}-${key.slice(0, 6)}${index}`;

    const storedRecipe = await prisma.recipe.upsert({
      where: { generationKey },
      update: {
        title: recipe.title,
        summary: recipe.summary,
        difficulty: recipe.difficulty,
        mood: recipe.mood,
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
        heroImageKey,
        pantryGap: JSON.stringify(recipe.pantryGap),
        tags: JSON.stringify(recipe.tags),
        nutrition: JSON.stringify(recipe.nutrition),
        ingredients: JSON.stringify(recipe.ingredients),
        steps: JSON.stringify(recipe.steps),
        rawJson: JSON.stringify(recipe),
      },
      create: {
        authorId: input.userId,
        generationKey,
        slug,
        title: recipe.title,
        summary: recipe.summary,
        difficulty: recipe.difficulty,
        mood: recipe.mood,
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
        heroImageKey,
        pantryGap: JSON.stringify(recipe.pantryGap),
        tags: JSON.stringify(recipe.tags),
        nutrition: JSON.stringify(recipe.nutrition),
        ingredients: JSON.stringify(recipe.ingredients),
        steps: JSON.stringify(recipe.steps),
        rawJson: JSON.stringify(recipe),
      },
    });

    storedRecipes.push(storedRecipe);
  }

  const payload: DiscoveryCachePayload = {
    potentialMealCount: generated.potentialMealCount,
    pairings: generated.pairings.map((pairing) => ({
      name: pairing.name,
      rationale: pairing.rationale,
      imageKey: getImageForRecipe(pairing.name),
    })),
    pantryInsight: generated.pantryInsight,
    recipeIds: storedRecipes.map((recipe) => recipe.id),
  };

  await prisma.suggestionCache.upsert({
    where: { key },
    update: {
      filters: JSON.stringify({ ingredients: normalizedIngredients, timeBudget: input.timeBudget, mood: input.mood }),
      responseJson: JSON.stringify(payload),
    },
    create: {
      key,
      userId: input.userId,
      filters: JSON.stringify({ ingredients: normalizedIngredients, timeBudget: input.timeBudget, mood: input.mood }),
      responseJson: JSON.stringify(payload),
    },
  });

  return {
    potentialMealCount: payload.potentialMealCount,
    pairings: payload.pairings,
    pantryInsight: payload.pantryInsight,
    recipes: storedRecipes.map((recipe) => serializeRecipe(recipe, savedIds.has(recipe.id))),
  };
}
