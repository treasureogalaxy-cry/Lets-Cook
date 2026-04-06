import { z } from "zod";

export const recipeIngredientSchema = z.object({
  name: z.string().min(2).max(80),
  amount: z.string().min(1).max(40),
  inPantry: z.boolean(),
  notes: z.string().min(1).max(160).optional(),
});

export const recipeStepSchema = z.object({
  title: z.string().min(3).max(60),
  instruction: z.string().min(15).max(260),
  durationMinutes: z.number().int().min(1).max(45),
  cue: z.string().min(6).max(100),
  usesIngredients: z.array(z.string().min(2).max(60)).min(1).max(4),
});

export const nutritionFactsSchema = z.object({
  calories: z.number().int().min(50).max(1500),
  proteinGrams: z.number().int().min(0).max(150),
  carbsGrams: z.number().int().min(0).max(200),
  fatGrams: z.number().int().min(0).max(150),
  fiberGrams: z.number().int().min(0).max(80),
});

export const generatedRecipeSchema = z.object({
  title: z.string().min(4).max(80),
  summary: z.string().min(20).max(260),
  difficulty: z.enum(["Easy", "Medium", "Ambitious"]),
  mood: z.string().min(3).max(40),
  tags: z.array(z.string().min(2).max(24)).min(2).max(5),
  whyThisMeal: z.string().min(30).max(360),
  efficiencyNote: z.string().min(10).max(160),
  bioSyncNote: z.string().min(10).max(180),
  quickCleanNote: z.string().min(10).max(160),
  pantryUsagePercent: z.number().int().min(0).max(100),
  matchScore: z.number().int().min(60).max(100),
  servings: z.number().int().min(1).max(6),
  prepMinutes: z.number().int().min(0).max(90),
  cookMinutes: z.number().int().min(1).max(180),
  totalMinutes: z.number().int().min(5).max(240),
  pantryGap: z.array(z.string().min(2).max(80)).max(4),
  nutrition: nutritionFactsSchema,
  ingredients: z.array(recipeIngredientSchema).min(4).max(16),
  steps: z.array(recipeStepSchema).min(4).max(10),
});

export const discoverySchema = z.object({
  potentialMealCount: z.number().int().min(3).max(40),
  pairings: z.array(
    z.object({
      name: z.string().min(2).max(60),
      rationale: z.string().min(10).max(180),
    }),
  ).min(2).max(4),
  pantryInsight: z.object({
    title: z.string().min(3).max(60),
    description: z.string().min(10).max(240),
    cta: z.string().min(3).max(40),
  }),
  recipes: z.array(generatedRecipeSchema).length(3),
});

export const rawRecipeIngredientSchema = z.object({
  name: z.string().min(2).max(120),
  amount: z.string().min(1).max(80),
  inPantry: z.boolean(),
  notes: z.string().min(1).max(240).optional(),
});

export const rawRecipeStepSchema = z.object({
  title: z.string().min(3).max(100),
  instruction: z.string().min(15).max(600),
  durationMinutes: z.number().int().min(1).max(45),
  cue: z.string().min(6).max(180),
  usesIngredients: z.array(z.string().min(2).max(80)).min(0).max(6),
});

export const rawGeneratedRecipeSchema = z.object({
  title: z.string().min(4).max(120),
  summary: z.string().min(20).max(500),
  difficulty: z.enum(["Easy", "Medium", "Ambitious"]),
  mood: z.string().min(3).max(60),
  tags: z.array(z.string().min(2).max(40)).min(2).max(8),
  whyThisMeal: z.string().min(30).max(600),
  efficiencyNote: z.string().min(10).max(240),
  bioSyncNote: z.string().min(10).max(260),
  quickCleanNote: z.string().min(10).max(240),
  pantryUsagePercent: z.number().int().min(0).max(100),
  matchScore: z.number().int().min(60).max(100),
  servings: z.number().int().min(1).max(6),
  prepMinutes: z.number().int().min(0).max(90),
  cookMinutes: z.number().int().min(1).max(180),
  totalMinutes: z.number().int().min(5).max(240),
  pantryGap: z.array(z.string().min(2).max(120)).max(6),
  nutrition: nutritionFactsSchema,
  ingredients: z.array(rawRecipeIngredientSchema).min(4).max(20),
  steps: z.array(rawRecipeStepSchema).min(4).max(12),
});

export const rawDiscoverySchema = z.object({
  potentialMealCount: z.number().int().min(3).max(40),
  pairings: z.array(
    z.object({
      name: z.string().min(2).max(80),
      rationale: z.string().min(10).max(260),
    }),
  ).min(2).max(6),
  pantryInsight: z.object({
    title: z.string().min(3).max(100),
    description: z.string().min(10).max(400),
    cta: z.string().min(3).max(80),
  }),
  recipes: z.array(rawGeneratedRecipeSchema).length(3),
});

export type GeneratedDiscovery = z.infer<typeof discoverySchema>;
export type RawGeneratedDiscovery = z.infer<typeof rawDiscoverySchema>;
