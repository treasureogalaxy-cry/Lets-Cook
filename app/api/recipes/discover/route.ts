import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { ensureUserPreferences, serializePreferences } from "@/lib/data";
import { discoverRecipes, getCachedDiscovery } from "@/lib/recipe-engine";
import { uniqueStrings } from "@/lib/utils";

const discoverSchema = z.object({
  ingredients: z.array(z.string()).min(1),
  timeBudget: z.string().min(1).max(10),
  mood: z.string().min(2).max(40),
  cachedOnly: z.boolean().optional(),
});

export async function POST(request: Request) {
  const user = await requireUser();
  const json = await request.json();
  const parsed = discoverSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Add at least one ingredient to discover recipes." }, { status: 400 });
  }

  const preferences = serializePreferences(await ensureUserPreferences(user.id));
  const payload = {
    userId: user.id,
    ingredients: uniqueStrings(parsed.data.ingredients),
    timeBudget: parsed.data.timeBudget,
    mood: parsed.data.mood,
    preferences,
  };

  try {
    const response = parsed.data.cachedOnly ? await getCachedDiscovery(payload) : await discoverRecipes(payload);

    if (!response) {
      return NextResponse.json({ error: "No cached recipes are available yet for this pantry." }, { status: 404 });
    }

    return NextResponse.json(response);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Recipe discovery failed.";
    const lowerMessage = errorMessage.toLowerCase();
    const status = lowerMessage.includes("quota")
      || lowerMessage.includes("rate limit")
      || lowerMessage.includes("resource exhausted")
      ? 429
      : 500;

    return NextResponse.json(
      {
        error: errorMessage,
      },
      { status },
    );
  }
}
