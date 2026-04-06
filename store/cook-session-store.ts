"use client";

import { create } from "zustand";
import type { CookingStatusValue, RecipeStep } from "@/lib/types";

type CookSessionStore = {
  sessionId: string | null;
  recipeId: string | null;
  steps: RecipeStep[];
  currentStep: number;
  remainingStepSeconds: number;
  isPaused: boolean;
  status: CookingStatusValue;
  hydrated: boolean;
  hydrate: (input: {
    sessionId: string;
    recipeId: string;
    steps: RecipeStep[];
    currentStep: number;
    remainingStepSeconds: number;
    isPaused: boolean;
    status: CookingStatusValue;
  }) => void;
  tick: () => void;
  togglePause: () => void;
  nextStep: () => void;
  previousStep: () => void;
  markCompleted: () => void;
};

function getStepSeconds(steps: RecipeStep[], index: number) {
  return Math.max((steps[index]?.durationMinutes ?? 1) * 60, 60);
}

export const useCookSessionStore = create<CookSessionStore>((set, get) => ({
  sessionId: null,
  recipeId: null,
  steps: [],
  currentStep: 0,
  remainingStepSeconds: 0,
  isPaused: false,
  status: "IN_PROGRESS",
  hydrated: false,
  hydrate(input) {
    set({ ...input, hydrated: true });
  },
  tick() {
    const state = get();
    if (state.isPaused || state.status === "COMPLETED" || state.remainingStepSeconds <= 0) {
      return;
    }

    set({ remainingStepSeconds: state.remainingStepSeconds - 1 });
  },
  togglePause() {
    const state = get();
    set({ isPaused: !state.isPaused, status: !state.isPaused ? "PAUSED" : "IN_PROGRESS" });
  },
  nextStep() {
    const state = get();
    if (state.currentStep >= state.steps.length - 1) {
      set({ status: "COMPLETED", isPaused: true, remainingStepSeconds: 0 });
      return;
    }

    const nextStep = state.currentStep + 1;
    set({
      currentStep: nextStep,
      remainingStepSeconds: getStepSeconds(state.steps, nextStep),
      isPaused: false,
      status: "IN_PROGRESS",
    });
  },
  previousStep() {
    const state = get();
    const nextStep = Math.max(state.currentStep - 1, 0);
    set({
      currentStep: nextStep,
      remainingStepSeconds: getStepSeconds(state.steps, nextStep),
      isPaused: true,
      status: "PAUSED",
    });
  },
  markCompleted() {
    set({ status: "COMPLETED", isPaused: true, remainingStepSeconds: 0 });
  },
}));
