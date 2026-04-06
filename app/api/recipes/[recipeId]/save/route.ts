import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { saveRecipeForUser } from "@/lib/data";

export async function POST(
  _request: Request,
  context: { params: Promise<{ recipeId: string }> },
) {
  const user = await requireUser();
  const { recipeId } = await context.params;
  const saved = await saveRecipeForUser(user.id, recipeId, true);

  return NextResponse.json({ saved });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ recipeId: string }> },
) {
  const user = await requireUser();
  const { recipeId } = await context.params;
  const saved = await saveRecipeForUser(user.id, recipeId, false);

  return NextResponse.json({ saved });
}
