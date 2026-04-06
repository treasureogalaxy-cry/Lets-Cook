import type { Metadata } from "next";
import { ProfilePage } from "@/components/profile/profile-page";
import { requireUser } from "@/lib/auth";
import { getLatestActiveSession, getProfileSummary, getSavedRecipes } from "@/lib/data";
import { DEFAULT_AVATAR_URL } from "@/lib/image-map";

export const metadata: Metadata = {
  title: "Profile",
};

export default async function ProfileRoute() {
  const user = await requireUser();
  const [summary, activeSession, previewRecipes] = await Promise.all([
    getProfileSummary(user.id),
    getLatestActiveSession(user.id),
    getSavedRecipes(user.id, 3),
  ]);

  return (
    <ProfilePage
      avatarUrl={user.image ?? DEFAULT_AVATAR_URL}
      userName={user.name ?? "Kitchen Guest"}
      mealsCooked={summary.mealsCooked}
      savedRecipes={summary.savedRecipes}
      dietTypeLabel={summary.dietTypeLabel}
      goalLabel={summary.goalLabel}
      activeSession={activeSession}
      previewRecipes={previewRecipes}
    />
  );
}
