import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, DoorOpen, Grid3X3 } from "lucide-react";
import { ExportButtons } from "@/components/export/export-buttons";
import { JadwalFilterBar } from "@/components/jadwal/jadwal-filter-bar";
import { JadwalTable } from "@/components/jadwal/jadwal-table";
import { parseJadwalFilterParams } from "@/lib/search-params";
import {
  getFilterOptions,
  getPublicSchedules,
} from "@/services/schedule-query-service";

interface JadwalPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const HEADER_LINK =
  "inline-flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20";

export default async function JadwalPage({ searchParams }: JadwalPageProps) {
  const rawParams = await searchParams;
  const filters = parseJadwalFilterParams(rawParams);

  const [schedules, options] = await Promise.all([
    getPublicSchedules(filters),
    getFilterOptions(),
  ]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-950 via-blue-900 to-blue-700 p-6 text-white shadow-sm md:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 -right-10 h-56 w-56 rounded-full bg-white/10"
        />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                Jadwal Resmi JTE
              </span>
              {options.activeTahunAkademik ? (
                <span className="rounded-full bg-sky-400/20 px-3 py-1 text-xs font-semibold text-sky-100 ring-1 ring-sky-300/30">
                  {options.activeTahunAkademik.nama}
                </span>
              ) : null}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
              Jadwal Kuliah Jurusan Teknik Elektro
            </h1>
            <p className="max-w-2xl text-sm text-blue-100">
              Telusuri jadwal kuliah aktif berdasarkan hari, ruangan, mata
              kuliah, dosen pengajar, semester, dan prodi/konsentrasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/matrix" className={HEADER_LINK}>
              <Grid3X3 className="h-4 w-4" />
              Lihat Matriks
            </Link>
            <Link href="/ruang-kosong" className={HEADER_LINK}>
              <DoorOpen className="h-4 w-4" />
              Cek Ruang Kosong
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <CalendarDays className="h-4 w-4 text-blue-700" />
          <span>
            Menampilkan{" "}
            <strong className="text-blue-950">{schedules.length}</strong> jadwal
            kuliah
          </span>
        </div>

        <Suspense fallback={null}>
          <ExportButtons />
        </Suspense>
      </div>

      <JadwalTable schedules={schedules} />
    </div>
  );
}