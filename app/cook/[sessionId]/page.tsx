import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CookModeClient } from "@/components/cook/cook-mode-client";
import { requireUser } from "@/lib/auth";
import { serializeActiveSession, serializeRecipe } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Cook Mode",
};

export default async function CookSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const user = await requireUser();
  const { sessionId } = await params;

  const session = await prisma.cookingSession.findFirst({
    where: {
      id: sessionId,
      userId: user.id,
    },
    include: {
      recipe: true,
    },
  });

  if (!session) {
    notFound();
  }

  const recipe = serializeRecipe(session.recipe, true);
  const activeSession = serializeActiveSession(session);

  return <CookModeClient recipe={recipe} session={activeSession} />;
}
