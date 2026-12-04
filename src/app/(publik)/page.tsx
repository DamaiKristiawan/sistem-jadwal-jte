import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  DoorOpen,
  Grid3X3,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { SIFAT_PRODI_LIST } from "@/lib/constants";
import { getIndonesianDayName } from "@/lib/time";
import { findAvailableRooms } from "@/services/room-availability-service";
import {
  getActiveTahunAkademik,
  getDashboardStats,
  getPublicSchedules,
} from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

const QUICK_LINKS = [
  {
    href: "/jadwal",
    title: "Jadwal Kuliah",
    desc: "Cari & ekspor jadwal resmi",
    icon: CalendarDays,
  },
  {
    href: "/matrix",
    title: "Matriks Ruangan",
    desc: "Pantau ruangan vs slot jam",
    icon: Grid3X3,
  },
  {
    href: "/ruang-kosong",
    title: "Cek Ruang Kosong",
    desc: "Temukan ruang siap pakai",
    icon: DoorOpen,
  },
  {
    href: "/admin",
    title: "Panel Pengelola",
    desc: "Untuk Admin & Ketua Jurusan",
    icon: ShieldCheck,
  },
];

const PRODI_DESCRIPTIONS: Record<string, string> = {
  "W/TE": "Teknik Elektro Reguler",
  "W/TI": "Teknik Informatika",
  "W/TTL": "Teknik Tenaga Listrik",
  "W/Elkaken": "Elektronika & Kendali",
  "W/Telti": "Telekomunikasi & TI",
  "P/W Konsentrasi": "Mata Kuliah Pilihan & Konsentrasi",
};

function getCurrentJakartaWindow(effectiveDay: string) {
  const now = new Date();
  const jakarta = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const [hh, mm] = jakarta.split(":").map(Number);
  const startMinutes = (hh ?? 7) * 60 + (mm ?? 30);
  const clampedStart = Math.max(7 * 60, Math.min(startMinutes, 18 * 60));
  const clampedEnd = Math.min(clampedStart + 100, 21 * 60);

  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    hari: effectiveDay,
    jamMulai: `${pad(Math.floor(clampedStart / 60))}:${pad(clampedStart % 60)}`,
    jamSelesai: `${pad(Math.floor(clampedEnd / 60))}:${pad(clampedEnd % 60)}`,
  };
}

export default async function BerandaPage() {
  const today = getIndonesianDayName();
  const effectiveDay = today === "Minggu" ? "Senin" : today;
  const currentWindow = getCurrentJakartaWindow(effectiveDay);

  const [activeTA, stats, todaySchedules, allSchedules, roomAvailability] =
    await Promise.all([
      getActiveTahunAkademik(),
      getDashboardStats(),
      getPublicSchedules({ hari: effectiveDay }),
      getPublicSchedules({}),
      findAvailableRooms(currentWindow),
    ]);

  const previewSchedules =
    todaySchedules.length > 0 ? todaySchedules : allSchedules;
  const preview = previewSchedules.slice(0, 3);
  const showingToday = todaySchedules.length > 0;
  const freeRoomsPreview = roomAvailability.availableRooms.slice(0, 4);

  const prodiCounts = new Map<string, number>();
  for (const s of allSchedules) {
    const key = s.mataKuliah.sifatProdi;
    prodiCounts.set(key, (prodiCounts.get(key) ?? 0) + 1);
  }

  const statTiles = [
    {
      label: "Jadwal Aktif",
      value: stats.totalJadwal,
      hint: `${stats.lockedJadwal} jadwal terkunci`,
      icon: CalendarDays,
    },
    {
      label: "Ruangan",
      value: stats.totalRuangan,
      hint: "Ruang kelas & laboratorium",
      icon: DoorOpen,
    },
    {
      label: "Dosen",
      value: stats.totalDosen,
      hint: "Dosen PJ & pendamping",
      icon: Users,
    },
    {
      label: "Mata Kuliah",
      value: stats.totalMataKuliah,
      hint: `${stats.totalSlotJam} slot jam tersedia`,
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-white via-white to-blue-50 shadow-xs">
        {/* Foto gedung: public/images/gedung-jte.jpg */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-3/5 bg-cover bg-center opacity-50 md:block"
          style={{
            backgroundImage: "url(/images/gedung-jte.jpg)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,0.85) 35%, transparent 95%)",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,0.85) 35%, transparent 95%)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1 bg-blue-900"
        />

        <div className="relative z-10 grid items-center gap-8 px-6 py-10 md:px-10 md:py-12 lg:grid-cols-12 lg:gap-10">
          {/* Kolom Kiri */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-blue-900 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white">
                Fakultas Teknik &bull; Universitas Lampung
              </span>
              {activeTA ? (
                <span className="inline-flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-900">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-700" />
                  {activeTA.nama}
                </span>
              ) : null}
            </div>

            <p className="text-xs font-semibold tracking-wider text-blue-700 uppercase">
              Sistem Informasi Penjadwalan Kuliah
            </p>
            <h1 className="mt-1.5 text-3xl leading-[1.15] font-bold tracking-tight text-slate-900 md:text-5xl">
              Jurusan Teknik Elektro{" "}
              <span className="text-blue-900">UNILA</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 md:text-base">
              Akses jadwal kuliah resmi, pantau matriks penggunaan ruangan
              secara langsung, dan temukan ruang kosong tanpa bentrok.
            </p>

            {/* Pencarian Cepat */}
            <form
              action="/jadwal"
              method="GET"
              className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="search"
                  placeholder="Cari mata kuliah, kode MK, dosen, atau ruangan..."
                  className="h-10 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs transition-colors focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-700/15"
                />
              </div>
              <button
                type="submit"
                className={buttonClasses("primary", "md", "shrink-0")}
              >
                <Search className="h-4 w-4" />
                Cari Jadwal
              </button>
            </form>

            {/* CTA & Pintasan Semester */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Link href="/jadwal" className={buttonClasses("secondary", "sm")}>
                <CalendarDays className="h-3.5 w-3.5" />
                Semua Jadwal
              </Link>
              <Link
                href="/ruang-kosong"
                className={buttonClasses("outline", "sm", "bg-white")}
              >
                <DoorOpen className="h-3.5 w-3.5 text-blue-700" />
                Ruang Kosong ({roomAvailability.totalAvailable})
              </Link>
              <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" />
              {[1, 3, 5, 7].map((smt) => (
                <Link
                  key={smt}
                  href={`/jadwal?semester=${smt}`}
                  className="rounded-md border border-slate-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900"
                >
                  Smt {smt}
                </Link>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Kartu Mengambang Ringkas di atas Foto Gedung */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-lg backdrop-blur-md">
              <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                    <Clock className="h-4 w-4" />
                  </span>
                  {showingToday
                    ? `Jadwal Hari ${effectiveDay}`
                    : "Jadwal Kuliah Aktif"}
                </p>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-800 tabular-nums">
                  {previewSchedules.length} kuliah
                </span>
              </div>

              {preview.length > 0 ? (
                <ul className="space-y-2.5">
                  {preview.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/jadwal?hari=${encodeURIComponent(
                          item.slotJam.hari
                        )}&search=${encodeURIComponent(item.mataKuliah.kode)}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3.5 py-2.5 transition-all duration-150 hover:border-blue-300 hover:bg-blue-50/50 active:scale-[0.99]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-slate-900 group-hover:text-blue-900">
                            {item.mataKuliah.nama}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-600">
                            {!showingToday ? `${item.slotJam.hari}, ` : ""}
                            {item.slotJam.label} &bull; {item.pj.nama}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-md bg-blue-900 px-2.5 py-1 text-[11px] font-bold text-white transition group-hover:bg-blue-700">
                          {item.ruangan.kode}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="rounded-xl bg-slate-50 px-3 py-5 text-center text-xs text-slate-500">
                  Belum ada jadwal perkuliahan aktif.
                </p>
              )}

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                <Link
                  href={
                    showingToday
                      ? `/jadwal?hari=${encodeURIComponent(effectiveDay)}`
                      : "/jadwal"
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-900"
                >
                  {showingToday
                    ? `Lihat semua jadwal ${effectiveDay}`
                    : "Lihat semua jadwal"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/matrix"
                  className="text-xs font-medium text-slate-500 transition-colors hover:text-blue-800"
                >
                  Matriks &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Akses cepat */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md active:scale-[0.99]"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition-colors group-hover:bg-blue-700 group-hover:text-white group-hover:ring-blue-700">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-slate-900">
                  {item.title}
                </span>
                <span className="block text-xs text-slate-500">{item.desc}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-300 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-700" />
            </Link>
          );
        })}
      </section>

      {/* Ketersediaan Ruangan Saat Ini + Telusuri Prodi/Konsentrasi */}
      <section className="grid gap-6 lg:grid-cols-12">
        {/* Ruang Kosong Saat Ini */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <div>
            <div className="border-b border-slate-100 pb-4">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Ketersediaan Langsung
              </span>
              <h2 className="mt-2 text-base font-bold text-slate-900">
                Ruang Kosong ({currentWindow.hari}, {currentWindow.jamMulai}–
                {currentWindow.jamSelesai})
              </h2>
              <p className="text-xs text-slate-500">
                {roomAvailability.totalAvailable} dari{" "}
                {roomAvailability.totalRooms} ruangan sedang tidak digunakan.
              </p>
            </div>

            {freeRoomsPreview.length > 0 ? (
              <ul className="mt-4 space-y-2.5">
                {freeRoomsPreview.map((room) => (
                  <li
                    key={room.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-900">
                          {room.kode}
                        </span>
                        <span className="truncate text-xs font-medium text-slate-700">
                          {room.nama}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {room.jenis} &bull; Lt. {room.lantai} &bull;{" "}
                        {room.kapasitas} kursi
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      Tersedia
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                Seluruh ruangan sedang terpakai pada rentang jam ini.
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <Link
              href="/ruang-kosong"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              Cari ruang kosong pada jam lain
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Telusuri Berdasarkan Prodi & Konsentrasi */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Telusuri Jadwal per Program Studi &amp; Konsentrasi
              </h2>
              <p className="text-xs text-slate-500">
                Pilih jalur wajib atau konsentrasi untuk melihat jadwal mata
                kuliah terkait.
              </p>
            </div>
            <Link
              href="/jadwal"
              className="text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              Lihat Semua &rarr;
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SIFAT_PRODI_LIST.map((sp) => {
              const count = prodiCounts.get(sp) ?? 0;
              return (
                <Link
                  key={sp}
                  href={`/jadwal?sifatProdi=${encodeURIComponent(sp)}`}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 transition-all duration-150 hover:border-blue-300 hover:bg-blue-50/40 active:scale-[0.99]"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-blue-900">
                      {sp}
                    </p>
                    <p className="text-xs text-slate-500">
                      {PRODI_DESCRIPTIONS[sp] ?? "Konsentrasi Teknik Elektro"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-blue-900 ring-1 ring-slate-200 tabular-nums">
                      {count} jadwal
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ringkasan */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Ringkasan {activeTA?.nama ?? "Semester Aktif"}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Data akademik terkini
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-blue-200"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      {tile.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 tabular-nums">
                      {tile.value}
                    </p>
                    <p className="text-[11px] text-slate-500">{tile.hint}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
