import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { startOrResumeCookingSession } from "@/lib/data";

export async function POST(
  _request: Request,
  context: { params: Promise<{ recipeId: string }> },
) {
  const user = await requireUser();
  const { recipeId } = await context.params;

  try {
    const session = await startOrResumeCookingSession(user.id, recipeId);
    return NextResponse.json({ session });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start cook mode." },
      { status: 404 },
    );
  }
}
