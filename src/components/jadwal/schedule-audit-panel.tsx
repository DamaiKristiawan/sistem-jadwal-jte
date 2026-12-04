import Link from "next/link";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import type { ScheduleAuditIssue } from "@/types";

interface ScheduleAuditPanelProps {
  issues: ScheduleAuditIssue[];
  showHealthyBanner?: boolean;
}

export function ScheduleAuditPanel({
  issues,
  showHealthyBanner = false,
}: ScheduleAuditPanelProps) {
  if (issues.length === 0) {
    if (!showHealthyBanner) return null;
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs font-medium text-emerald-900">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        <span>
          Audit jadwal bersih — seluruh jadwal memenuhi kapasitas ruangan,
          alokasi durasi SKS, dan bebas bentrok.
        </span>
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-amber-950">
              Jadwal Perlu Penyesuaian ({issues.length} temuan)
            </h2>
            <p className="text-xs text-amber-800">
              Ditemukan ketidaksesuaian kapasitas ruangan, durasi SKS, atau
              bentrokan yang perlu segera disesuaikan.
            </p>
          </div>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {issues.slice(0, 6).map((issue, idx) => (
          <li
            key={`${issue.jadwalId}-${issue.type}-${idx}`}
            className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200/80 bg-white px-4 py-3 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge
                  variant={issue.severity === "high" ? "danger" : "warning"}
                >
                  {issue.title}
                </Badge>
                <span className="font-mono text-xs font-bold text-blue-950">
                  {issue.ruanganKode}
                </span>
                <span className="text-xs text-slate-500">{issue.slotLabel}</span>
              </div>
              <p className="text-xs font-semibold text-slate-900">
                {issue.mataKuliah}
              </p>
              <p className="text-xs text-slate-600">{issue.description}</p>
            </div>

            <Link
              href={`/admin/jadwal/${issue.jadwalId}/edit`}
              className={buttonClasses("outline", "sm", "shrink-0")}
            >
              Sesuaikan Jadwal
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
