import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

interface MasterTableProps {
  title: string;
  description: string;
  createHref: string;
  createLabel: string;
  totalCount: number;
  children: React.ReactNode;
}

export function MasterTable({
  title,
  description,
  createHref,
  createLabel,
  totalCount,
  children,
}: MasterTableProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            {title}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            {description} &bull; Total:{" "}
            <strong className="text-blue-900">{totalCount}</strong>
          </p>
        </div>

        <Link href={createHref} className={buttonClasses("primary", "md")}>
          <Plus className="h-4 w-4" />
          {createLabel}
        </Link>
      </div>

      {children}
    </div>
  );
}
