"use client";

import * as React from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { JadwalDetailModal } from "@/components/jadwal/jadwal-detail-modal";
import type { MatrixScheduleData } from "@/services/matrix-service";
import type { JadwalWithRelations } from "@/types";

interface MatrixGridProps {
  matrix: MatrixScheduleData;
  adminMode?: boolean;
}

export function MatrixGrid({ matrix, adminMode = false }: MatrixGridProps) {
  const [selectedJadwal, setSelectedJadwal] =
    React.useState<JadwalWithRelations | null>(null);

  if (matrix.ruanganList.length === 0 || matrix.slotJamList.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-semibold text-blue-950">
          Belum ada data ruangan atau slot jam untuk hari {matrix.hari}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Pastikan data induk Ruangan dan Slot Jam untuk hari {matrix.hari} sudah
          ditambahkan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <p>
          Menampilkan matriks hari{" "}
          <strong className="text-blue-950">{matrix.hari}</strong> (
          {matrix.ruanganList.length} ruangan &times; {matrix.slotJamList.length}{" "}
          slot jam)
        </p>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-blue-700 bg-blue-700" />
            Terisi
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-amber-400 bg-amber-100" />
            Terkunci
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border border-dashed border-blue-200 bg-blue-50/40" />
            Kosong
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-blue-800 bg-blue-900 text-white">
              <th className="sticky left-0 z-10 min-w-[155px] border-r border-blue-800 bg-blue-900 px-3.5 py-3.5 font-semibold uppercase tracking-wider">
                Ruangan
              </th>
              {matrix.slotJamList.map((slot) => (
                <th
                  key={slot.id}
                  className="min-w-[180px] border-r border-blue-800 px-3 py-3.5 text-center font-mono font-semibold last:border-r-0"
                >
                  {slot.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80">
            {matrix.ruanganList.map((room) => (
              <tr key={room.id} className="hover:bg-blue-50/30">
                <th className="sticky left-0 z-10 border-r border-slate-200/80 bg-white px-3.5 py-3 align-top font-normal">
                  <div className="font-bold text-blue-950">{room.kode}</div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {room.nama} ({room.kapasitas} kursi)
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-blue-700/80">
                    {room.jenis}
                    {room.lokasi ? ` • ${room.lokasi}` : ""}
                  </p>
                </th>

                {matrix.slotJamList.map((slot) => {
                  const items = matrix.cells[`${room.id}::${slot.id}`] ?? [];

                  if (items.length === 0) {
                    return (
                      <td
                        key={slot.id}
                        className="border-r border-slate-200/80 bg-slate-50/40 p-2 align-middle last:border-r-0"
                      >
                        {adminMode ? (
                          <Link
                            href={`/admin/jadwal/baru?ruanganId=${room.id}&slotJamId=${slot.id}&hari=${encodeURIComponent(matrix.hari)}`}
                            className="flex min-h-[72px] items-center justify-center rounded-lg border border-dashed border-blue-200 bg-white/60 text-[11px] font-medium text-blue-600/70 transition-all hover:border-blue-600 hover:bg-blue-50/70 hover:text-blue-800"
                          >
                            + Kosong
                          </Link>
                        ) : (
                          <div className="flex min-h-[72px] items-center justify-center rounded-lg border border-dashed border-slate-200 text-[11px] text-slate-400">
                            Kosong
                          </div>
                        )}
                      </td>
                    );
                  }

                  return (
                    <td
                      key={slot.id}
                      className="border-r border-slate-200/80 p-2 align-top last:border-r-0"
                    >
                      <div className="space-y-1.5">
                        {items.map((sched) => {
                          const cardContent = (
                            <div
                              className={`rounded-xl border p-2.5 shadow-xs transition-all ${
                                sched.isLocked
                                  ? "border-amber-300 bg-amber-50 text-slate-900"
                                  : "border-blue-700 bg-blue-700 text-white"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-1.5">
                                <span className="font-mono text-[11px] font-bold">
                                  {sched.mataKuliah.kode}
                                </span>
                                {sched.isLocked ? (
                                  <Lock className="h-3 w-3 shrink-0 text-amber-700" />
                                ) : null}
                              </div>
                              <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug">
                                {sched.mataKuliah.nama}
                              </p>
                              <p
                                className={`mt-1 text-[11px] ${
                                  sched.isLocked
                                    ? "text-slate-700"
                                    : "text-blue-100"
                                }`}
                              >
                                {sched.pj.nama}
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1">
                                {sched.kelas.map((k) => (
                                  <span
                                    key={k.id}
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                      sched.isLocked
                                        ? "bg-amber-200/80 text-amber-950"
                                        : "bg-blue-900/60 text-white"
                                    }`}
                                  >
                                    {k.kelas}
                                  </span>
                                ))}
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                                    sched.isLocked
                                      ? "bg-white text-slate-700"
                                      : "bg-white/15 text-blue-50"
                                  }`}
                                >
                                  Smt {sched.mataKuliah.semester}
                                </span>
                              </div>
                            </div>
                          );

                          return adminMode ? (
                            <Link
                              key={sched.id}
                              href={`/admin/jadwal/${sched.id}/edit`}
                              className="block transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
                            >
                              {cardContent}
                            </Link>
                          ) : (
                            <button
                              key={sched.id}
                              type="button"
                              onClick={() => setSelectedJadwal(sched)}
                              className="block w-full cursor-pointer text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98]"
                            >
                              {cardContent}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <JadwalDetailModal
        jadwal={selectedJadwal}
        onClose={() => setSelectedJadwal(null)}
        showAdminEdit={adminMode}
      />
    </div>
  );
}
