export type AppTheme = "dark" | "light";
export type CookingStatusValue = "IN_PROGRESS" | "PAUSED" | "COMPLETED" | "ABANDONED";

export interface NutritionFacts {
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
}

export interface RecipeIngredient {
  name: string;
  amount: string;
  inPantry: boolean;
  notes?: string;
}

export interface RecipeStep {
  title: string;
  instruction: string;
  durationMinutes: number;
  cue: string;
  usesIngredients: string[];
}

export interface PantryInsight {
  title: string;
  description: string;
  cta: string;
}

export interface PairingSuggestion {
  name: string;
  rationale: string;
  imageKey: string;
}

export interface RecipeCardData {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  mood: string;
  tags: string[];
  whyThisMeal: string;
  efficiencyNote: string;
  bioSyncNote: string;
  quickCleanNote: string;
  pantryUsagePercent: number;
  matchScore: number;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  pantryGap: string[];
  nutrition: NutritionFacts;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  heroImageKey: string;
  saved: boolean;
  updatedAt?: string;
}

export interface DiscoveryResponseData {
  potentialMealCount: number;
  pairings: PairingSuggestion[];
  pantryInsight: PantryInsight;
  recipes: RecipeCardData[];
}

export interface UserPreferenceSnapshot {
  theme: AppTheme;
  dietPreferences: string[];
  nutritionGoal: string;
  preferredMoods: string[];
  pantryStaples: string[];
  notificationsEnabled: boolean;
  handsFreeMode: boolean;
  offlineCacheEnabled: boolean;
}

export interface ActiveCookingSessionSnapshot {
  id: string;
  recipeId: string;
  recipeTitle: string;
  recipeSummary: string;
  heroImageKey: string;
  currentStep: number;
  totalSteps: number;
  remainingStepSeconds: number;
  isPaused: boolean;
  status: CookingStatusValue;
}

export interface SavedRecipeCard {
  recipe: RecipeCardData;
  savedAt: string;
}
