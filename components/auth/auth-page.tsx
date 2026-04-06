"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { MaterialIcon } from "@/components/shared/material-icon";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

export function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("chef@letscook.app");
  const [password, setPassword] = useState("letscook123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (mode === "signup") {
        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error ?? "Unable to create your account.");
        }
      }

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error("That email and password combination did not work.");
      }

      router.push("/");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface px-6 py-10 text-on-surface">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-5xl flex-col justify-center gap-10 lg:flex-row lg:items-center lg:gap-16">
        <section className="max-w-lg space-y-6">
          <div className="flex items-center gap-3 text-primary-container">
            <MaterialIcon name="restaurant" className="text-[24px]" />
            <span className="text-xl font-bold tracking-tighter text-on-surface">LETSCOOK</span>
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Production Kitchen</p>
          <h1 className="text-5xl font-extrabold leading-tight tracking-[-0.03em] md:text-6xl">
            Cook with real pantry data, real sessions, and real AI recipes.
          </h1>
          <p className="max-w-md text-lg text-on-surface-variant">
            Sign in to curate meals, save recipes, and step through cook mode without leaving the design system.
          </p>
          <div className="rounded-[2rem] bg-surface-container-low p-6 text-sm text-on-surface-variant">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.15em] text-primary">Seeded Account</p>
            <p>`chef@letscook.app`</p>
            <p>`letscook123`</p>
          </div>
        </section>

        <section className="w-full max-w-md rounded-[2rem] bg-surface-container-low p-8 shadow-[0_24px_60px_rgba(0,0,0,0.2)]">
          <div className="mb-8 flex rounded-full bg-surface-container-high p-1 text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">
            {(["signin", "signup"] as const).map((value) => (
              <button
                key={value}
                type="button"
                className={cn(
                  "flex-1 rounded-full px-4 py-3 transition-colors",
                  mode === value ? "bg-primary-container text-on-primary" : "text-on-surface-variant",
                )}
                onClick={() => setMode(value)}
              >
                {value === "signin" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          <form className="space-y-5" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <label className="block space-y-2">
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">Name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-14 w-full rounded-xl bg-surface-container-high px-4 text-on-surface outline-none transition focus:ring-1 focus:ring-primary-container"
                  placeholder="Julian Anderson"
                  required
                />
              </label>
            ) : null}

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-14 w-full rounded-xl bg-surface-container-high px-4 text-on-surface outline-none transition focus:ring-1 focus:ring-primary-container"
                placeholder="chef@letscook.app"
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.15em] text-on-surface-variant">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-14 w-full rounded-xl bg-surface-container-high px-4 text-on-surface outline-none transition focus:ring-1 focus:ring-primary-container"
                placeholder="Minimum 8 characters"
                required
              />
            </label>

            {error ? <p className="rounded-xl bg-error/10 px-4 py-3 text-sm text-error">{error}</p> : null}

            <button
              type="submit"
              disabled={loading}
              className="premium-gradient flex h-14 w-full items-center justify-center gap-3 rounded-xl text-sm font-bold uppercase tracking-[0.15em] text-on-primary shadow-[0_20px_50px_rgba(245,158,11,0.2)] transition active:scale-[0.98] disabled:opacity-60"
            >
              <MaterialIcon name={mode === "signin" ? "login" : "person_add"} />
              {loading ? "Working..." : mode === "signin" ? "Enter Kitchen" : "Create Account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
