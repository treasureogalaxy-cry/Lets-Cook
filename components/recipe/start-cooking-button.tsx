"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MaterialIcon } from "@/components/shared/material-icon";
import { cn } from "@/lib/utils";

export function StartCookingButton({ recipeId, className, label = "START COOKING" }: { recipeId: string; className?: string; label?: string }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <button
      type="button"
      disabled={isLoading}
      className={cn(
        "premium-gradient flex items-center justify-center gap-3 rounded-xl text-lg font-bold text-[#472a00] shadow-[0_20px_50px_rgba(245,158,11,0.2)] transition-all active:scale-[0.98] disabled:opacity-60",
        className,
      )}
      onClick={async () => {
        setIsLoading(true);
        const response = await fetch(`/api/recipes/${recipeId}/start`, { method: "POST" });
        const data = await response.json();
        setIsLoading(false);

        if (!response.ok) {
          return;
        }

        router.push(`/cook/${data.session.id}`);
      }}
    >
      <MaterialIcon name="play_circle" filled />
      {isLoading ? "Preparing..." : label}
    </button>
  );
}
