import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteJadwalAction } from "@/actions/jadwal";
import { ExportButtons } from "@/components/export/export-buttons";
import { JadwalFilterBar } from "@/components/jadwal/jadwal-filter-bar";
import { JadwalTable } from "@/components/jadwal/jadwal-table";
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
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 p-6 text-white shadow-sm">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-10 h-48 w-48 rounded-full bg-white/10"
        />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight md:text-2xl">
                Kelola Penjadwalan Kuliah
              </h1>
              {options.activeTahunAkademik ? (
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-semibold text-sky-100 ring-1 ring-sky-300/30">
                  {options.activeTahunAkademik.nama}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-blue-100">
              Tambah, edit, kunci/buka kunci, atau hapus jadwal dengan validasi
              anti-bentrok otomatis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Suspense fallback={null}>
              <ExportButtons />
            </Suspense>
            <Link
              href="/admin/jadwal/baru"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-bold text-blue-900 shadow-sm transition hover:bg-blue-50"
            >
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </Link>
          </div>
        </div>
      </section>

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