import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, DoorOpen, Grid3X3 } from "lucide-react";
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

interface JadwalPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function JadwalPage({ searchParams }: JadwalPageProps) {
  const rawParams = await searchParams;
  const filters = parseJadwalFilterParams(rawParams);

  const [schedules, options] = await Promise.all([
    getPublicSchedules(filters),
    getFilterOptions(),
  ]);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="dark">Jadwal Resmi JTE</Badge>
            {options.activeTahunAkademik ? (
              <Badge variant="info">{options.activeTahunAkademik.nama}</Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-950">
            Jadwal Kuliah Jurusan Teknik Elektro
          </h1>
          <p className="text-sm text-slate-600">
            Telusuri jadwal kuliah aktif berdasarkan hari, ruangan, mata kuliah,
            dosen pengajar, semester, dan prodi/konsentrasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/matrix" className={buttonClasses("outline", "sm")}>
            <Grid3X3 className="h-4 w-4 text-blue-700" />
            Lihat Matriks
          </Link>
          <Link href="/ruang-kosong" className={buttonClasses("secondary", "sm")}>
            <DoorOpen className="h-4 w-4" />
            Cek Ruang Kosong
          </Link>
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
