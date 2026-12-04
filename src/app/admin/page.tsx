import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarCog,
  CalendarDays,
  CalendarRange,
  DoorOpen,
  Grid3X3,
  Plus,
  Users,
} from "lucide-react";
import { ScheduleAuditPanel } from "@/components/jadwal/schedule-audit-panel";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { verifySession } from "@/lib/dal";
import { getIndonesianDayName } from "@/lib/time";
import { getScheduleAuditIssues } from "@/services/schedule-audit-service";
import {
  getActiveTahunAkademik,
  getDashboardStats,
  getPublicSchedules,
} from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

const QUICK_ACTIONS = [
  { href: "/admin/jadwal/baru", label: "Buat Jadwal Kuliah Baru", icon: CalendarCog },
  { href: "/admin/tahun-akademik", label: "Kelola Semester Aktif", icon: CalendarRange },
  { href: "/ruang-kosong", label: "Cek Ruangan Kosong", icon: DoorOpen },
];

export default async function AdminDashboardPage() {
  const todayRaw = getIndonesianDayName();
  const today = todayRaw === "Minggu" ? "Senin" : todayRaw;

  const [session, activeTA, stats, todaySchedules, auditIssues] =
    await Promise.all([
      verifySession(),
      getActiveTahunAkademik(),
      getDashboardStats(),
      getPublicSchedules({ hari: today }),
      getScheduleAuditIssues(),
    ]);

  const isKajur = session?.role === "KAJUR";
  const title = isKajur ? "Dashboard Ketua Jurusan" : "Dashboard Admin";
  const subtitle = isKajur
    ? "Pantau jadwal dan aktivitas akademik JTE."
    : "Kelola jadwal dan data jurusan dengan mudah.";

  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());

  const roomsUsed = new Set(todaySchedules.map((s) => s.ruanganId)).size;
  const rows = todaySchedules.slice(0, 6);

  const statCards = [
    {
      label: "Total Jadwal Aktif",
      value: stats.totalJadwal,
      sub: `${stats.lockedJadwal} jadwal terkunci`,
      icon: CalendarDays,
      href: "/admin/jadwal",
    },
    {
      label: "Total Ruangan",
      value: stats.totalRuangan,
      sub: "Ruang kelas & lab",
      icon: Building2,
      href: "/admin/ruangan",
    },
    {
      label: "Total Dosen",
      value: stats.totalDosen,
      sub: "Dosen PJ & pendamping",
      icon: Users,
      href: "/admin/dosen",
    },
    {
      label: "Mata Kuliah",
      value: stats.totalMataKuliah,
      sub: `${stats.totalSlotJam} slot jam tersedia`,
      icon: BookOpen,
      href: "/admin/mata-kuliah",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="dark">{isKajur ? "Ketua Jurusan" : "Administrator"}</Badge>
              {activeTA ? (
                <Badge variant="info">{activeTA.nama}</Badge>
              ) : (
                <Badge variant="warning">Belum ada semester aktif</Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
              {title}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Halo, <span className="font-semibold text-slate-900">{session?.name ?? "Pengguna"}</span>.{" "}
              {subtitle}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{dateLabel}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link href="/admin/jadwal/baru" className={buttonClasses("primary", "md")}>
              <Plus className="h-4 w-4" />
              Tambah Jadwal
            </Link>
            <Link href="/admin/matrix" className={buttonClasses("outline", "md")}>
              <Grid3X3 className="h-4 w-4 text-blue-700" />
              Matriks Ruangan
            </Link>
          </div>
        </div>
      </section>

      {/* Statistik */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition-colors group-hover:bg-blue-700 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-700" />
              </div>
              <p className="mt-4 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {card.label}
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </Link>
          );
        })}
      </section>

      {/* Audit & Penyesuaian Jadwal (KF-12) */}
      <ScheduleAuditPanel issues={auditIssues} />

      {/* Jadwal hari ini + panel kanan */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <CalendarDays className="h-4 w-4 text-blue-700" />
                Jadwal Hari Ini ({today})
              </h2>
              <p className="text-xs text-slate-500">
                {todaySchedules.length} kuliah di {roomsUsed} ruangan.
              </p>
            </div>
            <Link
              href={`/admin/jadwal?hari=${encodeURIComponent(today)}`}
              className={buttonClasses("secondary", "sm")}
            >
              Lihat Semua
            </Link>
          </div>

          {rows.length === 0 ? (
            <div className="m-5 rounded-xl border border-dashed border-blue-200 p-8 text-center text-xs text-slate-500">
              Belum ada jadwal pada hari {today}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-2.5 whitespace-nowrap">Jam</th>
                    <th className="px-4 py-2.5">Kode</th>
                    <th className="px-4 py-2.5">Mata Kuliah &amp; Kelas</th>
                    <th className="px-4 py-2.5 text-center">SKS</th>
                    <th className="px-4 py-2.5">Dosen PJ</th>
                    <th className="px-4 py-2.5">Ruang</th>
                    <th className="px-4 py-2.5 text-center">SMT</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => {
                    const extra = [item.pd1, item.pd2, item.pd3].filter(Boolean).length;
                    return (
                      <tr
                        key={item.id}
                        className="border-t border-slate-100 align-top transition-colors hover:bg-blue-50/40"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold whitespace-nowrap text-blue-900">
                          {item.slotJam.label}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-blue-900">
                          {item.mataKuliah.kode}
                        </td>
                        <td className="min-w-[200px] px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {item.mataKuliah.nama}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {item.kelas.map((k) => (
                              <span
                                key={k.id}
                                className="rounded-md bg-blue-900 px-1.5 py-0.5 text-[10px] font-semibold text-white"
                              >
                                {k.kelas}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center text-xs font-semibold text-slate-700">
                          {item.mataKuliah.sks}
                        </td>
                        <td className="min-w-[150px] px-4 py-3 text-xs text-slate-700">
                          {item.pj.nama}
                          {extra > 0 ? (
                            <span className="ml-1 rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                              +{extra}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-900">
                            {item.ruangan.kode}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-800 ring-1 ring-blue-200">
                            {item.mataKuliah.semester}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {todaySchedules.length > rows.length ? (
                <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
                  +{todaySchedules.length - rows.length} jadwal lainnya pada hari
                  ini.
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-blue-900 p-5 text-white shadow-xs">
            <CalendarRange className="h-5 w-5 text-blue-200" />
            <p className="mt-3 text-[11px] font-semibold tracking-wider text-blue-200 uppercase">
              Semester Aktif
            </p>
            <p className="mt-0.5 text-lg font-bold">
              {activeTA?.nama ?? "Belum diatur"}
            </p>
            <p className="mt-1 text-xs text-blue-100">
              {stats.totalJadwal} jadwal &middot; {stats.lockedJadwal} terkunci
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-blue-950">Aksi Cepat</h2>
            <div className="space-y-2">
              {QUICK_ACTIONS.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-900"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      {item.label}
                    </span>
                    <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-700" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}