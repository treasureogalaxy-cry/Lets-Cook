"use client";

import { useEffect, useTransition } from "react";
import { signOut } from "next-auth/react";
import { BottomNav } from "@/components/chrome/bottom-nav";
import { ProfileHeader } from "@/components/chrome/profile-header";
import { MaterialIcon } from "@/components/shared/material-icon";
import { PageTransition } from "@/components/shared/page-transition";
import { DIETARY_OPTIONS } from "@/lib/constants";
import type { UserPreferenceSnapshot } from "@/lib/types";
import { cn } from "@/lib/utils";
import { usePreferencesStore } from "@/store/preferences-store";

const BEHAVIOR_OPTIONS: Array<{
  label: string;
  valueKey: "notificationsEnabled" | "handsFreeMode" | "offlineCacheEnabled";
  icon: string;
}> = [
  { label: "Cooking Notifications", valueKey: "notificationsEnabled", icon: "notifications_active" },
  { label: "Hands-free Mode", valueKey: "handsFreeMode", icon: "speed" },
  { label: "Offline Recipe Cache", valueKey: "offlineCacheEnabled", icon: "cloud_download" },
];

function Toggle({ enabled }: { enabled: boolean }) {
  return (
    <span className={cn("relative inline-flex h-6 w-11 items-center rounded-full", enabled ? "bg-primary-container" : "bg-surface-container-highest")}>
      <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition", enabled ? "translate-x-6" : "translate-x-1 bg-on-surface-variant")} />
    </span>
  );
}

export function SettingsPage({ avatarUrl, initialPreferences }: { avatarUrl: string; initialPreferences: UserPreferenceSnapshot }) {
  const hydratePreferences = usePreferencesStore((state) => state.hydrateFromServer);
  const theme = usePreferencesStore((state) => state.theme);
  const dietPreferences = usePreferencesStore((state) => state.dietPreferences);
  const notificationsEnabled = usePreferencesStore((state) => state.notificationsEnabled);
  const handsFreeMode = usePreferencesStore((state) => state.handsFreeMode);
  const offlineCacheEnabled = usePreferencesStore((state) => state.offlineCacheEnabled);
  const setTheme = usePreferencesStore((state) => state.setTheme);
  const toggleDietPreference = usePreferencesStore((state) => state.toggleDietPreference);
  const setBehaviorFlag = usePreferencesStore((state) => state.setBehaviorFlag);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    hydratePreferences(initialPreferences);
  }, [hydratePreferences, initialPreferences]);

  function persistPreference(payload: Record<string, unknown>) {
    startTransition(async () => {
      await fetch("/api/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    });
  }

  return (
    <>
      <ProfileHeader avatarUrl={avatarUrl} />
      <PageTransition className="pt-24 pb-32">
        <main className="mx-auto max-w-2xl px-6">
          <section className="mb-12">
            <h2 className="mb-2 text-4xl font-extrabold tracking-tight text-on-surface">Settings</h2>
            <p className="font-medium text-on-surface-variant">Manage your kitchen experience and dietary footprint.</p>
          </section>

          <div className="mb-10">
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.1em] text-primary">Appearance</h3>
            <div className="rounded-xl bg-surface-container-low p-1">
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-lg bg-surface-container-highest p-4 shadow-sm"
                onClick={() => {
                  const nextTheme = theme === "dark" ? "light" : "dark";
                  setTheme(nextTheme);
                  persistPreference({ theme: nextTheme });
                }}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <MaterialIcon name={theme === "dark" ? "dark_mode" : "light_mode"} />
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-on-surface">Dark Mode</p>
                    <p className="text-sm text-on-surface-variant">Easy on the eyes at night</p>
                  </div>
                </div>
                <Toggle enabled={theme === "dark"} />
              </button>
            </div>
          </div>

          <div className="mb-10">
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.1em] text-primary">Dietary Preferences</h3>
            <div className="grid grid-cols-2 gap-4">
              {DIETARY_OPTIONS.map((option) => {
                const active = dietPreferences.includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    className={cn(
                      "relative flex flex-col gap-4 rounded-2xl p-5 text-left transition-all",
                      active
                        ? "border-2 border-primary-container/50 bg-surface-container-highest"
                        : "border border-transparent bg-surface-container-low hover:border-primary/20",
                    )}
                    onClick={() => {
                      const next = active ? dietPreferences.filter((item) => item !== option) : [...dietPreferences, option];
                      toggleDietPreference(option);
                      persistPreference({ dietPreferences: next });
                    }}
                  >
                    {active ? <div className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary-container animate-pulse" /> : null}
                    <MaterialIcon
                      name={option === "Vegan" ? "energy_savings_leaf" : option === "Keto" ? "restaurant" : option === "Pescatarian" ? "set_meal" : "warning"}
                      filled={active && option === "Keto"}
                      className={cn("text-3xl", active ? "text-primary" : "text-secondary")}
                    />
                    <div>
                      <p className={cn("text-lg font-bold", active && "text-primary")}>{option}</p>
                      <p className="text-sm text-on-surface-variant">
                        {option === "Vegan"
                          ? "Plant-based only"
                          : option === "Keto"
                            ? "Low carb, high fat"
                            : option === "Pescatarian"
                              ? "Seafood & vegetables"
                              : "Celiac friendly"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mb-10 space-y-4">
            <h3 className="mb-6 text-xs font-bold uppercase tracking-[0.1em] text-primary">App Behavior</h3>
            {BEHAVIOR_OPTIONS.map(({ label, valueKey, icon }) => {
              const value =
                valueKey === "notificationsEnabled"
                  ? notificationsEnabled
                  : valueKey === "handsFreeMode"
                    ? handsFreeMode
                    : offlineCacheEnabled;

              return (
                <button
                  key={label}
                  type="button"
                  className="flex w-full items-center justify-between rounded-2xl bg-surface-container-low p-5"
                  onClick={() => {
                    setBehaviorFlag(valueKey, !value);
                    persistPreference({ [valueKey]: !value });
                  }}
                >
                  <div className="flex items-center gap-4">
                    <MaterialIcon name={icon} className="text-on-surface-variant" />
                    <p className="font-medium">{label}</p>
                  </div>
                  <Toggle enabled={value} />
                </button>
              );
            })}
          </div>

          <div className="relative mt-16 overflow-hidden rounded-[2rem] bg-surface-container-low p-8">
            <div className="relative z-10">
              <h4 className="mb-4 text-2xl font-bold">Privacy &amp; Security</h4>
              <p className="mb-8 max-w-sm leading-relaxed text-on-surface-variant">
                Your culinary data belongs to you. We never share your pantry habits with third parties.
              </p>
              <button type="button" className="rounded-full bg-gradient-to-r from-primary to-primary-container px-8 py-3 font-bold text-on-primary shadow-lg transition-opacity hover:opacity-90">
                Data Management
              </button>
            </div>
            <div className="absolute -bottom-10 -right-10 opacity-10">
              <MaterialIcon name="shield" filled className="text-[12rem]" />
            </div>
          </div>

          <div className="mt-12 flex justify-center">
            <button
              type="button"
              disabled={isPending}
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-2 rounded-full px-6 py-2 font-bold text-error transition-all hover:bg-error/10"
            >
              <MaterialIcon name="logout" />
              Sign Out
            </button>
          </div>
        </main>
      </PageTransition>
      <BottomNav active="profile" />
    </>
  );
}
