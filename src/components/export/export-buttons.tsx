"use client";

import { useSearchParams } from "next/navigation";
import { FileSpreadsheet, FileText, Printer } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";

export function ExportButtons() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const suffix = query ? `?${query}` : "";

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <a
        href={`/api/export/pdf${suffix}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses("outline", "sm")}
      >
        <FileText className="h-4 w-4 text-rose-600" />
        Unduh PDF
      </a>
      <a
        href={`/api/export/excel${suffix}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses("outline", "sm")}
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
        Unduh Excel (.xlsx)
      </a>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => window.print()}
      >
        <Printer className="h-4 w-4 text-blue-700" />
        Cetak
      </Button>
    </div>
  );
}
