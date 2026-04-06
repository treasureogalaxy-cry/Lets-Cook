import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { ensureUserPreferences, serializePreferences } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { uniqueStrings } from "@/lib/utils";

const preferencesSchema = z.object({
  theme: z.enum(["dark", "light"]).optional(),
  dietPreferences: z.array(z.string()).optional(),
  nutritionGoal: z.string().min(3).max(40).optional(),
  preferredMoods: z.array(z.string()).optional(),
  pantryStaples: z.array(z.string()).optional(),
  notificationsEnabled: z.boolean().optional(),
  handsFreeMode: z.boolean().optional(),
  offlineCacheEnabled: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  const user = await requireUser();
  await ensureUserPreferences(user.id);

  const json = await request.json();
  const parsed = preferencesSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid preference payload." }, { status: 400 });
  }

  const updated = await prisma.userPreference.update({
    where: { userId: user.id },
    data: {
      ...(parsed.data.theme ? { theme: parsed.data.theme === "light" ? "LIGHT" : "DARK" } : {}),
      ...(parsed.data.dietPreferences ? { dietPreferences: JSON.stringify(uniqueStrings(parsed.data.dietPreferences)) } : {}),
      ...(parsed.data.nutritionGoal ? { nutritionGoal: parsed.data.nutritionGoal } : {}),
      ...(parsed.data.preferredMoods ? { preferredMoods: JSON.stringify(uniqueStrings(parsed.data.preferredMoods)) } : {}),
      ...(parsed.data.pantryStaples ? { pantryStaples: JSON.stringify(uniqueStrings(parsed.data.pantryStaples)) } : {}),
      ...(typeof parsed.data.notificationsEnabled === "boolean" ? { notificationsEnabled: parsed.data.notificationsEnabled } : {}),
      ...(typeof parsed.data.handsFreeMode === "boolean" ? { handsFreeMode: parsed.data.handsFreeMode } : {}),
      ...(typeof parsed.data.offlineCacheEnabled === "boolean" ? { offlineCacheEnabled: parsed.data.offlineCacheEnabled } : {}),
    },
  });

  return NextResponse.json({ preferences: serializePreferences(updated) });
}
