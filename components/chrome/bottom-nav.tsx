import Link from "next/link";
import { MaterialIcon } from "@/components/shared/material-icon";
import { cn } from "@/lib/utils";

type NavKey = "curate" | "pantry" | "library" | "profile";

const navItems: Array<{ key: NavKey; href: string; icon: string; label: string }> = [
  { key: "curate", href: "/", icon: "auto_awesome", label: "Curate" },
  { key: "pantry", href: "/pantry", icon: "kitchen", label: "Pantry" },
  { key: "library", href: "/saved", icon: "menu_book", label: "Library" },
  { key: "profile", href: "/profile", icon: "person", label: "Profile" },
];

export function BottomNav({ active, className }: { active: NavKey; className?: string }) {
  return (
    <nav
      className={cn(
        "fixed bottom-6 left-1/2 z-50 flex w-[90%] max-w-md -translate-x-1/2 items-center justify-around rounded-[1.5rem] bg-[#2d3449]/60 px-4 py-3 shadow-[0_20px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl",
        className,
      )}
    >
      {navItems.map((item) => {
        const isActive = item.key === active;

        return (
          <Link
            key={item.key}
            href={item.href}
            className={cn(
              "flex scale-95 flex-col items-center justify-center px-4 py-2 transition-all active:scale-90",
              isActive
                ? "rounded-xl bg-amber-500/10 text-amber-500"
                : "text-[#dae2fd]/50 hover:bg-[#2d3449]/80 hover:text-[#dae2fd]",
            )}
          >
            <MaterialIcon name={item.icon} filled={isActive} className="text-[20px]" />
            <span className="mt-1 font-['Plus_Jakarta_SANS'] text-[10px] uppercase tracking-[0.05em]">
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
