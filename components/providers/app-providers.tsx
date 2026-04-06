"use client";

import { useEffect } from "react";
import { SessionProvider } from "next-auth/react";
import { usePreferencesStore } from "@/store/preferences-store";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const theme = usePreferencesStore((state) => state.theme);
  const hydrated = usePreferencesStore((state) => state.hydrated);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle("dark", theme !== "light");
  }, [theme, hydrated]);

  return <SessionProvider>{children}</SessionProvider>;
}
