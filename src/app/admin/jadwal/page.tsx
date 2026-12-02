import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteJadwalAction } from "@/actions/jadwal";
import { ExportButtons } from "@/components/export/export-buttons";
import { JadwalFilterBar } from "@/components/jadwal/jadwal-filter-bar";
import { JadwalTable } from "@/components/jadwal/jadwal-table";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { parseJadwalFilterParams } from "@/lib/search-params";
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

  const [schedules, options] = await Promise.all([
    getPublicSchedules(filters),
    getFilterOptions(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-blue-950">
              Kelola Penjadwalan Kuliah
            </h1>
            {options.activeTahunAkademik ? (
              <Badge variant="info">{options.activeTahunAkademik.nama}</Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambah, edit, kunci/buka kunci, atau hapus jadwal dengan validasi
            anti-bentrok otomatis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Suspense fallback={null}>
            <ExportButtons />
          </Suspense>
          <Link href="/admin/jadwal/baru" className={buttonClasses("primary", "md")}>
            <Plus className="h-4 w-4" />
            Tambah Jadwal
          </Link>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-28 rounded-2xl border border-slate-200/80 bg-white" />
        }
      >
        <JadwalFilterBar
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
