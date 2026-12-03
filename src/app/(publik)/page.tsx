import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock,
  DoorOpen,
  Grid3X3,
  ShieldCheck,
  Users,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { getIndonesianDayName } from "@/lib/time";
import {
  getActiveTahunAkademik,
  getDashboardStats,
  getPublicSchedules,
} from "@/services/schedule-query-service";

const QUICK_LINKS = [
  {
    href: "/jadwal",
    title: "Jadwal Kuliah",
    desc: "Akses jadwal kelas terbaru",
    icon: CalendarDays,
  },
  {
    href: "/matrix",
    title: "Matriks Ruangan",
    desc: "Lihat ruangan vs jam sekilas",
    icon: Grid3X3,
  },
  {
    href: "/ruang-kosong",
    title: "Cek Ruang Kosong",
    desc: "Temukan ruang yang bebas pakai",
    icon: DoorOpen,
  },
  {
    href: "/admin",
    title: "Kelola Jadwal",
    desc: "Untuk Admin & Ketua Jurusan",
    icon: ShieldCheck,
  },
];

export default async function BerandaPage() {
  const today = getIndonesianDayName();
  const effectiveDay = today === "Minggu" ? "Senin" : today;

  const [activeTA, stats, todaySchedules] = await Promise.all([
    getActiveTahunAkademik(),
    getDashboardStats(),
    getPublicSchedules({ hari: effectiveDay }),
  ]);

  const preview = todaySchedules.slice(0, 3);

  const statTiles = [
    {
      label: "Jadwal Aktif",
      value: stats.totalJadwal,
      hint: `${stats.lockedJadwal} jadwal terkunci`,
      icon: CalendarDays,
      tone: "bg-blue-50 text-blue-700",
    },
    {
      label: "Ruangan",
      value: stats.totalRuangan,
      hint: "Ruang kelas & laboratorium",
      icon: DoorOpen,
      tone: "bg-teal-50 text-teal-700",
    },
    {
      label: "Dosen",
      value: stats.totalDosen,
      hint: "Dosen PJ & pendamping",
      icon: Users,
      tone: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Mata Kuliah",
      value: stats.totalMataKuliah,
      hint: `${stats.totalSlotJam} slot jam tersedia`,
      icon: BookOpen,
      tone: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-white via-blue-50 to-blue-100 shadow-sm">
        {/* Foto gedung (opsional): public/images/gedung-jte.jpg */}
        <div
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-1/2 bg-cover bg-center md:block lg:w-3/5"
          style={{
            backgroundImage: "url(/images/gedung-jte.jpg)",
            WebkitMaskImage: "linear-gradient(to left, black 55%, transparent)",
            maskImage: "linear-gradient(to left, black 55%, transparent)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 -left-20 h-56 w-56 rounded-full bg-blue-200/50 blur-2xl"
        />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-1.5 bg-gradient-to-r from-blue-900 via-blue-600 to-amber-400"
        />

        <div className="relative z-10 max-w-xl px-6 pt-10 pb-6 md:px-12 md:pt-16 md:pb-16">
          {activeTA ? (
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {activeTA.nama}
            </span>
          ) : null}
          <p className="text-lg font-semibold text-slate-600 md:text-2xl">
            Selamat Datang di
          </p>
          <h1 className="mt-1 text-4xl leading-tight font-extrabold tracking-tight text-blue-950 md:text-6xl">
            Sistem Jadwal Kelas <span className="text-blue-700">JTE</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600 md:text-base">
            Akses jadwal kuliah, cek ruangan yang kosong, dan telusuri jadwal
            berdasarkan dosen, semester, serta prodi dengan mudah dan cepat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/jadwal" className={buttonClasses("primary", "md")}>
              <CalendarDays className="h-4 w-4" />
              Lihat Jadwal
            </Link>
            <Link href="/ruang-kosong" className={buttonClasses("outline", "md")}>
              <DoorOpen className="h-4 w-4 text-blue-700" />
              Cek Ruang Kosong
            </Link>
          </div>
        </div>

        {/* Jadwal hari ini */}
        <div className="relative z-10 px-6 pb-8 lg:absolute lg:right-8 lg:bottom-8 lg:w-80 lg:p-0">
          <div className="rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between">
              <p className="flex items-center gap-2 text-sm font-bold text-blue-950">
                <Clock className="h-4 w-4 text-blue-700" />
                Jadwal {effectiveDay}
              </p>
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                {todaySchedules.length} kuliah
              </span>
            </div>

            {preview.length > 0 ? (
              <ul className="space-y-2">
                {preview.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900">
                        {item.mataKuliah.nama}
                      </p>
                      <p className="font-mono text-[11px] text-blue-800">
                        {item.slotJam.label}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-blue-900">
                      {item.ruangan.kode}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-xs text-slate-500">
                Belum ada jadwal pada hari ini.
              </p>
            )}

            <Link
              href={`/jadwal?hari=${effectiveDay}`}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
            >
              Lihat semua jadwal {effectiveDay}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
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
              className="group flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-blue-950">
                  {item.title}
                </span>
                <span className="block text-xs text-slate-500">{item.desc}</span>
              </span>
              <ArrowRight className="h-4 w-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-700" />
            </Link>
          );
        })}
      </section>

      {/* Ringkasan */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-blue-950">
          Ringkasan {activeTA?.nama ?? "Semester Aktif"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <div
                key={tile.label}
                className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tile.tone}`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                    {tile.label}
                  </p>
                  <p className="text-3xl font-extrabold text-blue-950">
                    {tile.value}
                  </p>
                  <p className="text-[11px] text-slate-500">{tile.hint}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}