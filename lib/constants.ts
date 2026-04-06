export const TIME_FILTER_OPTIONS = [
  { label: "15 min", value: "15" },
  { label: "30 min", value: "30" },
  { label: "45 min", value: "45" },
  { label: "60 min", value: "60" },
] as const;

export const MOOD_FILTER_OPTIONS = [
  { label: "Balanced", value: "Balanced" },
  { label: "Comfort", value: "Comfort" },
  { label: "Fresh", value: "Fresh" },
  { label: "High Protein", value: "High Protein" },
  { label: "Adventurous", value: "Adventurous" },
] as const;

export const DIETARY_OPTIONS = ["Vegan", "Keto", "Pescatarian", "Gluten Free"] as const;

export const GOAL_OPTIONS = ["Balanced", "High-protein", "Low-carb", "Quick recovery"] as const;
