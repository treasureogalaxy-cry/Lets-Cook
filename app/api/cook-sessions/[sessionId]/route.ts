import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { updateCookingSessionProgress } from "@/lib/data";

const updateSessionSchema = z.object({
  currentStep: z.number().int().min(0).optional(),
  remainingStepSeconds: z.number().int().min(0).optional(),
  isPaused: z.boolean().optional(),
  status: z.enum(["IN_PROGRESS", "PAUSED", "COMPLETED", "ABANDONED"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ sessionId: string }> },
) {
  const user = await requireUser();
  const { sessionId } = await context.params;
  const json = await request.json();
  const parsed = updateSessionSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cook session payload." }, { status: 400 });
  }

  try {
    const session = await updateCookingSessionProgress(user.id, sessionId, parsed.data);
    return NextResponse.json({ session });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update session." },
      { status: 404 },
    );
  }
}
