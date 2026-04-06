"use client";

import { useTransition } from "react";
import { MaterialIcon } from "@/components/shared/material-icon";
import { usePreferencesStore } from "@/store/preferences-store";

export function ThemeToggleButton() {
  const theme = usePreferencesStore((state) => state.theme);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => {
        const nextTheme = theme === "dark" ? "light" : "dark";
        setTheme(nextTheme);

        startTransition(async () => {
          await fetch("/api/preferences", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ theme: nextTheme }),
          }).catch(() => undefined);
        });
      }}
      className="text-[#dae2fd]/70 transition-opacity hover:opacity-80"
      aria-label="Toggle theme"
      disabled={isPending}
    >
      <MaterialIcon name={theme === "dark" ? "light_mode" : "dark_mode"} />
    </button>
  );
}
