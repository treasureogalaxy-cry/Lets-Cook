"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppTheme, UserPreferenceSnapshot } from "@/lib/types";

type PreferenceStore = UserPreferenceSnapshot & {
  hydrated: boolean;
  hydrateFromServer: (snapshot: Partial<UserPreferenceSnapshot>) => void;
  setTheme: (theme: AppTheme) => void;
  toggleDietPreference: (value: string) => void;
  setNutritionGoal: (value: string) => void;
  setPantryStaples: (values: string[]) => void;
  setPreferredMoods: (values: string[]) => void;
  setBehaviorFlag: (
    key: "notificationsEnabled" | "handsFreeMode" | "offlineCacheEnabled",
    value: boolean,
  ) => void;
  markHydrated: () => void;
};

const defaults: UserPreferenceSnapshot = {
  theme: "dark",
  dietPreferences: [],
  nutritionGoal: "Balanced",
  preferredMoods: ["Balanced"],
  pantryStaples: [],
  notificationsEnabled: false,
  handsFreeMode: true,
  offlineCacheEnabled: true,
};

export const usePreferencesStore = create<PreferenceStore>()(
  persist(
    (set, get) => ({
      ...defaults,
      hydrated: false,
      hydrateFromServer(snapshot) {
        set({
          ...get(),
          ...snapshot,
          dietPreferences: snapshot.dietPreferences ?? get().dietPreferences,
          preferredMoods: snapshot.preferredMoods ?? get().preferredMoods,
          pantryStaples: snapshot.pantryStaples ?? get().pantryStaples,
        });
      },
      setTheme(theme) {
        set({ theme });
      },
      toggleDietPreference(value) {
        const current = new Set(get().dietPreferences);
        if (current.has(value)) {
          current.delete(value);
        } else {
          current.add(value);
        }
        set({ dietPreferences: [...current] });
      },
      setNutritionGoal(value) {
        set({ nutritionGoal: value });
      },
      setPantryStaples(values) {
        set({ pantryStaples: values });
      },
      setPreferredMoods(values) {
        set({ preferredMoods: values });
      },
      setBehaviorFlag(key, value) {
        set({ [key]: value } as Pick<PreferenceStore, typeof key>);
      },
      markHydrated() {
        set({ hydrated: true });
      },
    }),
    {
      name: "letscook-preferences",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        dietPreferences: state.dietPreferences,
        nutritionGoal: state.nutritionGoal,
        preferredMoods: state.preferredMoods,
        pantryStaples: state.pantryStaples,
        notificationsEnabled: state.notificationsEnabled,
        handsFreeMode: state.handsFreeMode,
        offlineCacheEnabled: state.offlineCacheEnabled,
      }),
      onRehydrateStorage: () => (state) => {
        state?.markHydrated();
      },
    },
  ),
);
