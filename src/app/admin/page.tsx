import Link from "next/link";
import {
  BookOpen,
  Building2,
  CalendarCog,
  CalendarDays,
  Grid3X3,
  Lock,
  Plus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { getIndonesianDayName } from "@/lib/time";
import {
  getActiveTahunAkademik,
  getDashboardStats,
  getPublicSchedules,
} from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const todayRaw = getIndonesianDayName();
  const today = todayRaw === "Minggu" ? "Senin" : todayRaw;

  const [activeTA, stats, todaySchedules] = await Promise.all([
    getActiveTahunAkademik(),
    getDashboardStats(),
    getPublicSchedules({ hari: today }),
  ]);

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
      sub: "Ruang kelas & lab terdaftar",
      icon: Building2,
      href: "/admin/ruangan",
    },
    {
      label: "Total Dosen",
      value: stats.totalDosen,
      sub: "Dosen PJ & Pendamping",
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

  const usedRoomMap = new Map<
    string,
    {
      kode: string;
      nama: string;
      entries: Array<{ id: string; jam: string; mk: string; kelas: string[] }>;
    }
  >();

  for (const s of todaySchedules) {
    const current = usedRoomMap.get(s.ruanganId) ?? {
      kode: s.ruangan.kode,
      nama: s.ruangan.nama,
      entries: [],
    };
    current.entries.push({
      id: s.id,
      jam: s.slotJam.label,
      mk: `${s.mataKuliah.kode} - ${s.mataKuliah.nama}`,
      kelas: s.kelas.map((k) => k.kelas),
    });
    usedRoomMap.set(s.ruanganId, current);
  }

  const usedRoomsToday = Array.from(usedRoomMap.values());

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="dark">Ringkasan Sistem</Badge>
            {activeTA ? (
              <Badge variant="info">{activeTA.nama}</Badge>
            ) : (
              <Badge variant="warning">Belum ada semester aktif</Badge>
            )}
          </div>
          <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-blue-950">
            Ringkasan Sistem Jadwal JTE
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Kelola penjadwalan kuliah, pencegahan bentrok, dan seluruh data
            induk Jurusan Teknik Elektro.
          </p>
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
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-blue-400 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </p>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50/80 text-blue-700 transition-colors group-hover:bg-blue-700 group-hover:text-white group-hover:border-blue-700">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-blue-950">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </Link>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-blue-950">
                Ruangan Terpakai Hari Ini ({today})
              </h2>
              <p className="text-xs text-slate-500">
                {usedRoomsToday.length} ruangan memiliki jadwal aktif pada hari{" "}
                {today}.
              </p>
            </div>
            <Link
              href={`/admin/jadwal?hari=${encodeURIComponent(today)}`}
              className={buttonClasses("secondary", "sm")}
            >
              Lihat Semua
            </Link>
          </div>

          {usedRoomsToday.length === 0 ? (
            <div className="rounded-xl border border-dashed border-blue-200 p-8 text-center text-xs text-slate-500">
              Belum ada ruangan yang terjadwal pada hari {today}.
            </div>
          ) : (
            <div className="space-y-3">
              {usedRoomsToday.map((room) => (
                <div
                  key={room.kode}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-blue-950">
                      {room.kode} — {room.nama}
                    </p>
                    <Badge variant="info">{room.entries.length} sesi</Badge>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {room.entries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-slate-900">
                          <span className="mr-2 font-mono font-bold text-blue-800">
                            {entry.jam}
                          </span>
                          {entry.mk}
                        </span>
                        <div className="flex gap-1">
                          {entry.kelas.map((k) => (
                            <Badge key={k} variant="dark">
                              {k}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold text-blue-950">Aksi Cepat</h2>
          <div className="space-y-2">
            <Link
              href="/admin/jadwal/baru"
              className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-900"
            >
              <span className="flex items-center gap-2">
                <CalendarCog className="h-4 w-4 text-blue-700" />
                Buat Jadwal Kuliah Baru
              </span>
              <span className="text-xs text-blue-600">&rarr;</span>
            </Link>
            <Link
              href="/admin/tahun-akademik"
              className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-900"
            >
              <span className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-blue-700" />
                Kelola Semester Aktif
              </span>
              <span className="text-xs text-blue-600">&rarr;</span>
            </Link>
            <Link
              href="/ruang-kosong"
              className="flex items-center justify-between rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-900"
            >
              <span className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-blue-700" />
                Cek Ruangan Kosong
              </span>
              <span className="text-xs text-blue-600">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
