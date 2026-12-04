import Link from "next/link";
import { Accessibility, BarChart3, Building2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getScheduleAnalyticsReport } from "@/services/report-service";

export const dynamic = "force-dynamic";

export default async function AdminLaporanPage() {
  const report = await getScheduleAnalyticsReport();

  const aktifMengajar = report.dosenRows.filter((d) => d.totalJadwal > 0).length;
  const ruangTerpakai = report.roomRows.filter((r) => r.totalJadwal > 0).length;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="dark">Laporan Akademik</Badge>
              {report.activeTA ? (
                <Badge variant="info">{report.activeTA.nama}</Badge>
              ) : null}
            </div>
            <h1 className="mt-2.5 flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
              <BarChart3 className="h-5 w-5 text-blue-700" />
              Rekap Beban Dosen &amp; Utilisasi Ruangan
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Ringkasan distribusi SKS dosen pengajar dan tingkat pemanfaatan
              ruangan perkuliahan untuk evaluasi Ketua Jurusan dan Admin.
            </p>
          </div>
          <Link href="/admin/jadwal" className={buttonClasses("outline", "sm")}>
            Kelola Jadwal
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Total Jadwal Aktif
            </p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
              {report.totalJadwal}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Dosen Terjadwal
            </p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
              {aktifMengajar} / {report.dosenRows.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Ruangan Digunakan
            </p>
            <p className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
              {ruangTerpakai} / {report.roomRows.length}
            </p>
          </div>
        </div>
      </section>

      {/* Tabel Beban Mengajar Dosen */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-blue-700" />
          <h2 className="text-base font-bold text-slate-900">
            Rekap Beban Mengajar Dosen
          </h2>
        </div>

        <Table>
          <TableHeader>
            <tr>
              <TableHead>Nama Dosen</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-center">Jadwal</TableHead>
              <TableHead className="text-center">PJ</TableHead>
              <TableHead className="text-center">PD</TableHead>
              <TableHead className="text-center">Total Kelas</TableHead>
              <TableHead className="text-center">Total SKS</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {report.dosenRows.map((d) => (
              <TableRow key={d.id}>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900">{d.nama}</span>
                    {d.isLansia ? (
                      <Badge variant="warning">
                        <Accessibility className="h-3 w-3" />
                        Prioritas Lansia
                      </Badge>
                    ) : null}
                  </div>
                  {d.nip ? (
                    <p className="font-mono text-[11px] text-slate-500">
                      NIP {d.nip}
                    </p>
                  ) : null}
                </TableCell>
                <TableCell>
                  <Badge variant={d.status === "AKTIF" ? "success" : "warning"}>
                    {d.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-center font-semibold tabular-nums">
                  {d.totalJadwal}
                </TableCell>
                <TableCell className="text-center tabular-nums">
                  {d.sebagaiPJ}
                </TableCell>
                <TableCell className="text-center tabular-nums">
                  {d.sebagaiPD}
                </TableCell>
                <TableCell className="text-center tabular-nums">
                  {d.totalKelas}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={d.totalSks > 0 ? "info" : "outline"}>
                    {d.totalSks} SKS
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* Tabel Utilisasi Ruangan */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Building2 className="h-4 w-4 text-blue-700" />
          <h2 className="text-base font-bold text-slate-900">
            Rekap Utilisasi Ruangan ({report.totalWeeklySlots} slot/minggu)
          </h2>
        </div>

        <Table>
          <TableHeader>
            <tr>
              <TableHead>Ruangan</TableHead>
              <TableHead>Jenis &amp; Lantai</TableHead>
              <TableHead className="text-center">Kapasitas</TableHead>
              <TableHead className="text-center">Sesi / Minggu</TableHead>
              <TableHead className="text-center">Durasi Total</TableHead>
              <TableHead>Okupansi Waktu</TableHead>
              <TableHead className="text-center">Rata-Rata Kursi</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {report.roomRows.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <p className="font-mono text-xs font-bold text-blue-900">
                    {r.kode}
                  </p>
                  <p className="text-xs font-semibold text-slate-900">
                    {r.nama}
                  </p>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="outline">{r.jenis}</Badge>
                    <Badge variant="outline">Lt. {r.lantai}</Badge>
                    {r.aksesLansia ? (
                      <Badge variant="success">Ramah Lansia</Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-center text-xs font-semibold tabular-nums">
                  {r.kapasitas} kursi
                </TableCell>
                <TableCell className="text-center font-semibold tabular-nums">
                  {r.totalJadwal}
                </TableCell>
                <TableCell className="text-center text-xs tabular-nums">
                  {r.totalMenit} menit
                </TableCell>
                <TableCell className="min-w-[150px]">
                  <div className="flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-700"
                        style={{ width: `${r.utilizationPercent}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-semibold text-slate-700 tabular-nums">
                      {r.utilizationPercent}%
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  {r.avgOccupancyPercent !== null ? (
                    <Badge variant="info">{r.avgOccupancyPercent}% kursi</Badge>
                  ) : (
                    <span className="text-xs text-slate-400">-</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
