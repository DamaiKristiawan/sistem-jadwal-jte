import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteJadwalAction } from "@/actions/jadwal";
import { ExportButtons } from "@/components/export/export-buttons";
import { JadwalFilterBar } from "@/components/jadwal/jadwal-filter-bar";
import { JadwalTable } from "@/components/jadwal/jadwal-table";
import { ScheduleAuditPanel } from "@/components/jadwal/schedule-audit-panel";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { parseJadwalFilterParams } from "@/lib/search-params";
import { getScheduleAuditIssues } from "@/services/schedule-audit-service";
import {
  getFilterOptions,
  getPublicSchedules,
} from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

interface AdminJadwalPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminJadwalPage({
  searchParams,
}: AdminJadwalPageProps) {
  const rawParams = await searchParams;
  const filters = parseJadwalFilterParams(rawParams);

  const [schedules, options, auditIssues] = await Promise.all([
    getPublicSchedules(filters),
    getFilterOptions(),
    getScheduleAuditIssues(filters.tahunAkademikId),
  ]);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="dark">Penjadwalan</Badge>
              {options.activeTahunAkademik ? (
                <Badge variant="info">{options.activeTahunAkademik.nama}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              Kelola Penjadwalan Kuliah
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Tambah, edit, kunci/buka kunci, atau hapus jadwal dengan validasi
              anti-bentrok dan prioritas ruangan otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Suspense fallback={null}>
              <ExportButtons />
            </Suspense>
            <Link
              href="/admin/jadwal/baru"
              className={buttonClasses("primary", "sm")}
            >
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </Link>
          </div>
        </div>
      </section>

      <ScheduleAuditPanel issues={auditIssues} showHealthyBanner />

      <Suspense
        fallback={
          <div className="h-28 rounded-2xl border border-slate-200/80 bg-white" />
        }
      >
        <JadwalFilterBar
          tahunAkademikOptions={options.tahunAkademikList.map((ta) => ({
            id: ta.id,
            label: ta.isActive ? `${ta.nama} (Aktif)` : ta.nama,
          }))}
          ruanganOptions={options.ruanganList.map((r) => ({
            id: r.id,
            label: `${r.kode} - ${r.nama}`,
          }))}
          mataKuliahOptions={options.mataKuliahList.map((mk) => ({
            id: mk.id,
            label: `${mk.kode} - ${mk.nama}`,
          }))}
          dosenOptions={options.dosenList.map((d) => ({
            id: d.id,
            label: d.nama,
          }))}
        />
      </Suspense>

      <JadwalTable
        schedules={schedules}
        showAdminActions
        onDeleteAction={deleteJadwalAction}
      />
    </div>
  );
}