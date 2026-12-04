"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarCheck2, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HARI_LIST, KELAS_LIST, SEMESTER_LIST } from "@/lib/constants";
import { getIndonesianDayName } from "@/lib/time";

export interface FilterOptionItem {
  id: string;
  label: string;
}

interface JadwalFilterBarProps {
  tahunAkademikOptions?: FilterOptionItem[];
  ruanganOptions: FilterOptionItem[];
  mataKuliahOptions: FilterOptionItem[];
  dosenOptions: FilterOptionItem[];
}

const PRODI_OPTIONS = [
  { value: "W/TI", label: "TI (W/TI)" },
  { value: "W/TE", label: "TE (W/TE)" },
  { value: "W/TTL", label: "TTL (W/TTL)" },
  { value: "W/Elkaken", label: "Elkaken (W/Elkaken)" },
  { value: "W/Telti", label: "Telti (W/Telti)" },
  { value: "P/W Konsentrasi", label: "P/W Konsentrasi" },
];

const SELECT_CLASS =
  "h-9 w-full rounded-lg border border-slate-200/90 bg-white px-2.5 text-xs font-medium text-slate-800 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="block text-[10px] font-bold tracking-wider text-slate-500 uppercase">
        {label}
      </span>
      {children}
    </label>
  );
}

export function JadwalFilterBar({
  tahunAkademikOptions,
  ruanganOptions,
  mataKuliahOptions,
  dosenOptions,
}: JadwalFilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const updateParam = React.useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        next.set(key, value.trim());
      } else {
        next.delete(key);
      }
      const query = next.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateParam("search", searchInputRef.current?.value ?? "");
  }

  function handleTodayClick() {
    const today = getIndonesianDayName();
    const targetDay = today === "Minggu" ? "Senin" : today;
    const currentHari = searchParams.get("hari");
    updateParam("hari", currentHari === targetDay ? "" : targetDay);
  }

  function handleReset() {
    if (searchInputRef.current) {
      searchInputRef.current.value = "";
    }
    router.push(pathname, { scroll: false });
  }

  const todayName = getIndonesianDayName();
  const effectiveToday = todayName === "Minggu" ? "Senin" : todayName;
  const activeHari = searchParams.get("hari") ?? "";
  const isTodayActive = activeHari === effectiveToday;
  const hasAnyFilter = Array.from(searchParams.keys()).length > 0;

  return (
    <div className="no-print space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-blue-600/70" />
            <input
              key={urlSearch}
              ref={searchInputRef}
              type="text"
              defaultValue={urlSearch}
              placeholder="Cari mata kuliah, kode, ruangan, atau nama dosen..."
              className="h-10 w-full rounded-lg border border-slate-200/90 bg-white pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <Button type="submit" variant="primary" size="md">
            Cari
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={isTodayActive ? "primary" : "secondary"}
            size="md"
            onClick={handleTodayClick}
          >
            <CalendarCheck2 className="h-4 w-4" />
            Jadwal Hari Ini ({effectiveToday})
          </Button>
          {hasAnyFilter ? (
            <Button
              type="button"
              variant="ghost"
              size="md"
              onClick={handleReset}
            >
              <RotateCcw className="h-4 w-4" />
              Atur Ulang Filter
            </Button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-4">
        {tahunAkademikOptions && tahunAkademikOptions.length > 1 ? (
          <FilterField label="Tahun Akademik">
            <select
              aria-label="Filter Tahun Akademik"
              value={searchParams.get("tahunAkademikId") ?? ""}
              onChange={(e) => updateParam("tahunAkademikId", e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="">Semester Aktif</option>
              {tahunAkademikOptions.map((ta) => (
                <option key={ta.id} value={ta.id}>
                  {ta.label}
                </option>
              ))}
            </select>
          </FilterField>
        ) : null}

        <FilterField label="Hari">
          <select
            aria-label="Filter Hari"
            value={activeHari}
            onChange={(e) => updateParam("hari", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Hari</option>
            {HARI_LIST.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Ruangan">
          <select
            aria-label="Filter Ruangan"
            value={searchParams.get("ruanganId") ?? ""}
            onChange={(e) => updateParam("ruanganId", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Ruangan</option>
            {ruanganOptions.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Mata Kuliah">
          <select
            aria-label="Filter Mata Kuliah"
            value={searchParams.get("mataKuliahId") ?? ""}
            onChange={(e) => updateParam("mataKuliahId", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Mata Kuliah</option>
            {mataKuliahOptions.map((mk) => (
              <option key={mk.id} value={mk.id}>
                {mk.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Dosen Pengajar">
          <select
            aria-label="Filter Dosen"
            value={searchParams.get("dosenId") ?? ""}
            onChange={(e) => updateParam("dosenId", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Dosen</option>
            {dosenOptions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Semester">
          <select
            aria-label="Filter Semester"
            value={searchParams.get("semester") ?? ""}
            onChange={(e) => updateParam("semester", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Semester</option>
            {SEMESTER_LIST.map((s) => (
              <option key={s} value={String(s)}>
                Semester {s}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Prodi / W-P">
          <select
            aria-label="Filter Prodi / Konsentrasi"
            value={searchParams.get("sifatProdi") ?? ""}
            onChange={(e) => updateParam("sifatProdi", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Prodi / W-P</option>
            {PRODI_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </FilterField>

        <FilterField label="Kelas">
          <select
            aria-label="Filter Kelas"
            value={searchParams.get("kelas") ?? ""}
            onChange={(e) => updateParam("kelas", e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Semua Kelas</option>
            {KELAS_LIST.map((k) => (
              <option key={k} value={k}>
                Kelas {k}
              </option>
            ))}
          </select>
        </FilterField>
      </div>
    </div>
  );
}
