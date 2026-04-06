import Link from "next/link";
import { MaterialIcon } from "@/components/shared/material-icon";

export function ProfileHeader({ avatarUrl }: { avatarUrl: string }) {
  return (
    <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-[#0b1326]/80 px-6 backdrop-blur-md">
      <div className="flex items-center gap-4">
        <Link href="/settings" className="text-amber-500 transition-colors hover:text-amber-400">
          <MaterialIcon name="menu" />
        </Link>
        <Link href="/" className="font-['Plus_Jakarta_SANS'] text-xl font-extrabold tracking-[-0.02em] text-amber-500">
          LETSCOOK
        </Link>
      </div>
      <Link href="/settings" className="flex items-center">
        <img src={avatarUrl} alt="Profile" className="h-8 w-8 rounded-full border-2 border-primary-container/20 object-cover" />
      </Link>
    </header>
  );
}
