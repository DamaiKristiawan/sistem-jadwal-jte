"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HARI_LIST } from "@/lib/constants";

interface MatrixDayTabsProps {
  activeHari: string;
}

export function MatrixDayTabs({ activeHari }: MatrixDayTabsProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 p-1.5 shadow-xs">
      {HARI_LIST.map((hari) => {
        const active = hari === activeHari;
        return (
          <Link
            key={hari}
            href={`${pathname}?hari=${encodeURIComponent(hari)}`}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
              active
                ? "bg-blue-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-white hover:text-blue-900 hover:shadow-xs"
            }`}
          >
            {hari}
          </Link>
        );
      })}
    </div>
  );
}
