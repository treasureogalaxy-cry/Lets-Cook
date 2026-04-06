import type { Metadata } from "next";
import { SettingsPage } from "@/components/settings/settings-page";
import { requireUser } from "@/lib/auth";
import { ensureUserPreferences, serializePreferences } from "@/lib/data";
import { DEFAULT_AVATAR_URL } from "@/lib/image-map";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsRoute() {
  const user = await requireUser();
  const preferences = serializePreferences(await ensureUserPreferences(user.id));

  return <SettingsPage avatarUrl={user.image ?? DEFAULT_AVATAR_URL} initialPreferences={preferences} />;
}
