import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MasterSearchInput } from "@/components/master/master-search-input";
import { buttonClasses } from "@/components/ui/button";

interface MasterTableProps {
  title: string;
  description: string;
  createHref: string;
  createLabel: string;
  totalCount: number;
  searchPlaceholder?: string;
  children: React.ReactNode;
}

export function MasterTable({
  title,
  description,
  createHref,
  createLabel,
  totalCount,
  searchPlaceholder,
  children,
}: MasterTableProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-200 tabular-nums">
              {totalCount} data
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {searchPlaceholder ? (
            <React.Suspense fallback={null}>
              <MasterSearchInput placeholder={searchPlaceholder} />
            </React.Suspense>
          ) : null}
          <Link href={createHref} className={buttonClasses("primary", "md")}>
            <Plus className="h-4 w-4" />
            {createLabel}
          </Link>
        </div>
      </div>

      {children}
    </div>
  );
}
