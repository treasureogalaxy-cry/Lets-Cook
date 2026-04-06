"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/shared/material-icon";
import { cn } from "@/lib/utils";
import { useDiscoveryStore } from "@/store/discovery-store";

export function SaveRecipeButton({
  recipeId,
  initialSaved,
  className,
  pill = false,
}: {
  recipeId: string;
  initialSaved: boolean;
  className?: string;
  pill?: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [isPending, startTransition] = useTransition();
  const upsertRecipeSavedState = useDiscoveryStore((state) => state.upsertRecipeSavedState);

  return (
    <button
      type="button"
      aria-label={saved ? "Remove from saved recipes" : "Save recipe"}
      className={cn(
        pill
          ? "flex items-center gap-2 rounded-full bg-background/60 px-4 py-2 text-primary backdrop-blur-md"
          : "flex h-10 w-10 items-center justify-center rounded-full bg-background/60 text-primary backdrop-blur-md",
        className,
      )}
      disabled={isPending}
      onClick={() => {
        const nextSaved = !saved;
        setSaved(nextSaved);
        upsertRecipeSavedState(recipeId, nextSaved);

        startTransition(async () => {
          const response = await fetch(`/api/recipes/${recipeId}/save`, {
            method: nextSaved ? "POST" : "DELETE",
          });

          if (!response.ok) {
            setSaved(!nextSaved);
            upsertRecipeSavedState(recipeId, !nextSaved);
            return;
          }

          router.refresh();
        });
      }}
    >
      <MaterialIcon name={pill ? "bookmark" : "favorite"} filled={saved} className="text-[20px]" />
      {pill ? <span className="text-xs font-bold uppercase tracking-widest">{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
