import Link from "next/link";
import type { ReactNode } from "react";
import { MaterialIcon } from "@/components/shared/material-icon";

export function BrandHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between bg-[#0b1326]/60 px-6 backdrop-blur-xl">
      <Link href="/" className="flex items-center gap-2">
        <MaterialIcon name="restaurant" className="text-[#F59E0B]" />
        <span className="text-xl font-bold tracking-tighter text-[#dae2fd]">LETSCOOK</span>
      </Link>
      <div className="flex items-center gap-4">{right}</div>
    </header>
  );
}
