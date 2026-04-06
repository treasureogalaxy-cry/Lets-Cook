"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/shared/material-icon";
import type { ActiveCookingSessionSnapshot, RecipeCardData } from "@/lib/types";
import { getImageUrl } from "@/lib/image-map";
import { formatTimer } from "@/lib/utils";
import { useCookSessionStore } from "@/store/cook-session-store";

function highlightDuration(instruction: string, durationMinutes: number) {
  const pattern = new RegExp(`(${durationMinutes}\\s*(?:minute|minutes|min))`, "i");
  const parts = instruction.split(pattern);

  return parts.map((part, index) =>
    pattern.test(part) ? (
      <span key={`${part}-${index}`} className="text-primary">
        {part}
      </span>
    ) : (
      <span key={`${part}-${index}`}>{part}</span>
    ),
  );
}

export function CookModeClient({ recipe, session }: { recipe: RecipeCardData; session: ActiveCookingSessionSnapshot }) {
  const router = useRouter();
  const hydrate = useCookSessionStore((state) => state.hydrate);
  const tick = useCookSessionStore((state) => state.tick);
  const togglePause = useCookSessionStore((state) => state.togglePause);
  const nextStep = useCookSessionStore((state) => state.nextStep);
  const previousStep = useCookSessionStore((state) => state.previousStep);
  const markCompleted = useCookSessionStore((state) => state.markCompleted);
  const currentStep = useCookSessionStore((state) => state.currentStep);
  const remainingStepSeconds = useCookSessionStore((state) => state.remainingStepSeconds);
  const isPaused = useCookSessionStore((state) => state.isPaused);
  const status = useCookSessionStore((state) => state.status);
  const sessionId = useCookSessionStore((state) => state.sessionId);

  useEffect(() => {
    hydrate({
      sessionId: session.id,
      recipeId: recipe.id,
      steps: recipe.steps,
      currentStep: session.currentStep,
      remainingStepSeconds: session.remainingStepSeconds,
      isPaused: session.isPaused,
      status: session.status,
    });
  }, [hydrate, recipe.id, recipe.steps, session]);

  useEffect(() => {
    if (isPaused || status === "COMPLETED") {
      return;
    }

    const interval = window.setInterval(() => {
      tick();
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isPaused, status, tick]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void fetch(`/api/cook-sessions/${sessionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentStep, remainingStepSeconds, isPaused, status }),
      });
    }, 500);

    return () => window.clearTimeout(timeout);
  }, [currentStep, isPaused, remainingStepSeconds, sessionId, status]);

  const step = recipe.steps[currentStep] ?? recipe.steps[0];
  const next = recipe.steps[currentStep + 1];
  const previous = recipe.steps[Math.max(currentStep - 1, 0)];
  const currentStepSeconds = Math.max((step?.durationMinutes ?? 1) * 60, 60);
  const progressWithinStep = 1 - Math.min(remainingStepSeconds / currentStepSeconds, 1);
  const circumference = 2 * Math.PI * 48;
  const strokeOffset = circumference * (1 - progressWithinStep);
  const completion = ((currentStep + 1) / recipe.steps.length) * 100;
  const backgroundKey = recipe.heroImageKey === "steak" ? "sear" : recipe.heroImageKey;
  const activeIngredient = step?.usesIngredients[0] ?? recipe.ingredients[0]?.name ?? "Sea salt";
  const nextIngredient = next?.usesIngredients[0] ?? recipe.ingredients[1]?.name ?? "Fresh herbs";

  const handleNext = async () => {
    if (currentStep >= recipe.steps.length - 1) {
      markCompleted();
      if (sessionId) {
        await fetch(`/api/cook-sessions/${sessionId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ currentStep, remainingStepSeconds: 0, isPaused: true, status: "COMPLETED" }),
        });
      }
      router.push("/saved");
      router.refresh();
      return;
    }

    nextStep();
  };

  return (
    <>
      <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-[#0b1326]/60 px-6 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-3">
          <MaterialIcon name="restaurant" className="text-[#F59E0B]" />
          <h1 className="text-xl font-bold tracking-tighter text-[#dae2fd]">LETSCOOK</h1>
        </Link>
        <div className="flex items-center gap-6">
          <span className="text-[10px] font-medium uppercase tracking-[0.05em] text-[#dae2fd]/50">
            Step {currentStep + 1} of {recipe.steps.length}
          </span>
          <Link href={`/recipe/${recipe.id}`} className="text-[#dae2fd]/70 transition-opacity hover:opacity-80">
            <MaterialIcon name="close" />
          </Link>
        </div>
      </header>

      <main className="relative flex h-screen w-full flex-col items-center justify-center overflow-hidden bg-step-warm px-6 text-on-surface">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-20">
          <img src={getImageUrl(backgroundKey)} alt="Cook mode background" className="h-full w-full object-cover grayscale" />
          <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </div>

        <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center">
          <div className="mb-12">
            <span className="rounded-full bg-secondary-container px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-on-secondary-container">
              {step?.title ?? "Active Cooking"}
            </span>
          </div>

          <div className="mb-16 space-y-4">
            <h2 className="font-headline text-lg font-medium uppercase tracking-wide text-on-surface-variant opacity-60">The Action</h2>
            <p className="max-w-3xl font-headline text-4xl font-extrabold leading-[1.1] tracking-tight text-on-surface md:text-6xl">
              {step ? highlightDuration(step.instruction, step.durationMinutes) : null}
            </p>
          </div>

          <div className="group relative mb-20 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="h-64 w-64 -rotate-90 transform md:h-80 md:w-80">
              <circle cx="50" cy="50" r="48" className="fill-transparent stroke-surface-container-highest" strokeWidth="1.6" />
              <circle
                cx="50"
                cy="50"
                r="48"
                className="fill-transparent stroke-primary-container transition-all duration-1000"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-headline text-6xl font-light tracking-tighter text-on-surface md:text-8xl">{formatTimer(remainingStepSeconds)}</span>
              <div className="mt-2 flex items-center gap-2 text-primary">
                <MaterialIcon name="timer" className="text-sm" />
                <span className="text-xs font-bold uppercase tracking-widest">Remaining</span>
              </div>
            </div>
            <button
              type="button"
              className="absolute -bottom-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg shadow-primary/20 transition-transform active:scale-95"
              onClick={() => togglePause()}
            >
              <MaterialIcon name={isPaused ? "play_arrow" : "pause"} filled className="text-[20px]" />
            </button>
          </div>

          <div className="mb-12 flex gap-4">
            {[
              ["In-Use", activeIngredient],
              ["Up Next", nextIngredient],
            ].map(([label, ingredient]) => (
              <div key={label} className="flex items-center gap-4 rounded-xl px-6 py-4 backdrop-blur-md">
                <div className="h-10 w-10 overflow-hidden rounded-lg bg-surface-container">
                  <img src={getImageUrl(ingredient.toLowerCase().includes("rosemary") ? "rosemary" : ingredient.toLowerCase().includes("salt") ? "salt" : recipe.heroImageKey)} alt={ingredient} className="h-full w-full object-cover" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">{label}</p>
                  <p className="text-sm font-medium text-on-surface">{ingredient}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <nav className="pointer-events-none fixed bottom-0 left-0 right-0 z-50 flex h-32 items-center justify-between px-8 md:px-24">
        <button type="button" className="pointer-events-auto flex items-center gap-4 group" onClick={() => previousStep()}>
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-outline-variant transition-colors group-hover:bg-surface-container-high">
            <MaterialIcon name="arrow_back" className="text-on-surface" />
          </div>
          <div className="hidden text-left md:block">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Previous</span>
            <span className="text-sm font-medium text-on-surface/60">{previous?.title ?? recipe.title}</span>
          </div>
        </button>
        <button type="button" className="pointer-events-auto flex items-center gap-4 group" onClick={handleNext}>
          <div className="hidden text-right md:block">
            <span className="block text-[10px] font-bold uppercase tracking-widest text-primary">
              {currentStep >= recipe.steps.length - 1 ? "Finish Dish" : "Next Step"}
            </span>
            <span className="text-sm font-medium text-on-surface">{next?.title ?? recipe.title}</span>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-container text-on-primary shadow-xl shadow-primary/10 transition-opacity group-hover:opacity-90">
            <MaterialIcon name="arrow_forward" className="text-on-primary" />
          </div>
        </button>
      </nav>

      <div className="fixed bottom-0 left-0 h-1 w-full bg-surface-container">
        <div className="h-full bg-primary-container" style={{ width: `${completion}%` }} />
      </div>
      <div className="pointer-events-none fixed inset-0 z-[-1] bg-surface-container-lowest opacity-30 mix-blend-overlay" />
    </>
  );
}
