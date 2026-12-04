"use client";

import * as React from "react";
import Link from "next/link";
import {
  Accessibility,
  BookOpen,
  Building2,
  Clock,
  Copy,
  Lock,
  MapPin,
  Pencil,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { showToast } from "@/components/ui/toast";
import { SKS_DURASI_MENIT } from "@/lib/constants";
import { getSlotDurationMinutes } from "@/lib/time";
import type { JadwalWithRelations } from "@/types";

interface JadwalDetailModalProps {
  jadwal: JadwalWithRelations | null;
  onClose: () => void;
  showAdminEdit?: boolean;
}

export function JadwalDetailModal({
  jadwal,
  onClose,
  showAdminEdit = false,
}: JadwalDetailModalProps) {
  React.useEffect(() => {
    if (!jadwal) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [jadwal, onClose]);

  if (!jadwal) return null;

  const slotMinutes = getSlotDurationMinutes(
    jadwal.slotJam.jamMulai,
    jadwal.slotJam.jamSelesai
  );
  const totalKelasMhs = jadwal.kelas.reduce(
    (sum, k) => sum + k.jumlahMahasiswa,
    0
  );
  const dosenList = [
    { role: "PJ", person: jadwal.pj },
    jadwal.pd1 ? { role: "PD1", person: jadwal.pd1 } : null,
    jadwal.pd2 ? { role: "PD2", person: jadwal.pd2 } : null,
    jadwal.pd3 ? { role: "PD3", person: jadwal.pd3 } : null,
  ].filter(
    (d): d is { role: string; person: JadwalWithRelations["pj"] } => Boolean(d)
  );

  async function handleCopySummary() {
    if (!jadwal) return;
    const summary = [
      `${jadwal.mataKuliah.kode} - ${jadwal.mataKuliah.nama} (${jadwal.mataKuliah.sks} SKS)`,
      `Kelas: ${jadwal.kelas.map((k) => k.kelas).join(", ")}`,
      `Waktu: ${jadwal.slotJam.hari}, ${jadwal.slotJam.label}`,
      `Ruang: ${jadwal.ruangan.kode} - ${jadwal.ruangan.nama} (Lt. ${jadwal.ruangan.lantai})`,
      `Dosen PJ: ${jadwal.pj.nama}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      showToast("Ringkasan jadwal disalin ke clipboard.", "success");
    } catch {
      showToast("Gagal menyalin ke clipboard.", "error");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="animate-modal-in w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="border-b border-blue-800 bg-blue-900 px-6 py-5 text-white">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-white/15 px-2 py-0.5 font-mono text-xs font-bold">
                  {jadwal.mataKuliah.kode}
                </span>
                <span className="rounded-md bg-amber-400/20 px-2 py-0.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                  {jadwal.mataKuliah.sks} SKS ({jadwal.mataKuliah.sks * SKS_DURASI_MENIT} mnt)
                </span>
                {jadwal.isLocked ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-slate-950">
                    <Lock className="h-3 w-3" />
                    Terkunci
                  </span>
                ) : null}
              </div>
              <h3 className="text-lg font-extrabold leading-snug">
                {jadwal.mataKuliah.nama}
              </h3>
              <p className="text-xs text-blue-100">
                Semester {jadwal.mataKuliah.semester} &bull;{" "}
                {jadwal.mataKuliah.sifatProdi} &bull;{" "}
                {jadwal.tahunAkademik.nama}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg bg-white/10 p-1.5 text-white/80 transition hover:bg-white/20 hover:text-white"
              aria-label="Tutup detail jadwal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] space-y-4 overflow-y-auto p-6 text-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <Clock className="h-3.5 w-3.5 text-blue-700" />
                Waktu Perkuliahan
              </p>
              <p className="mt-1.5 text-sm font-bold text-blue-950">
                {jadwal.slotJam.hari}, {jadwal.slotJam.label}
              </p>
              <p className="text-xs text-slate-500">
                Durasi slot: {slotMinutes} menit
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <Building2 className="h-3.5 w-3.5 text-blue-700" />
                Ruangan
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-blue-950">
                  {jadwal.ruangan.kode}
                </span>
                <span className="text-xs text-slate-700">
                  ({jadwal.ruangan.nama})
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                <span>Lt. {jadwal.ruangan.lantai}</span>
                <span>&bull;</span>
                <span>{jadwal.ruangan.kapasitas} kursi</span>
                {jadwal.ruangan.aksesLansia ? (
                  <Badge variant="success">Ramah Lansia</Badge>
                ) : null}
              </div>
              {jadwal.ruangan.lokasi ? (
                <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin className="h-3 w-3 shrink-0 text-slate-400" />
                  {jadwal.ruangan.lokasi}
                </p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <BookOpen className="h-3.5 w-3.5 text-blue-700" />
                Kelas &amp; Peserta
              </p>
              <span className="text-xs font-semibold text-blue-900">
                {totalKelasMhs > 0
                  ? `${totalKelasMhs} mahasiswa terdaftar`
                  : `Estimasi MK: ${jadwal.mataKuliah.jumlahPeserta} mhs`}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {jadwal.kelas.map((k) => (
                <span
                  key={k.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  Kelas {k.kelas}
                  {k.jumlahMahasiswa > 0 ? (
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px]">
                      {k.jumlahMahasiswa} mhs
                    </span>
                  ) : null}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <Users className="h-3.5 w-3.5 text-blue-700" />
              Tim Dosen Pengampu
            </p>
            <ul className="mt-2 space-y-2">
              {dosenList.map((d) => (
                <li
                  key={d.role}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        d.role === "PJ"
                          ? "bg-blue-700 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {d.role}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {d.person.nama}
                    </span>
                  </div>
                  {d.person.isLansia ? (
                    <Badge variant="warning">
                      <Accessibility className="h-3 w-3" />
                      Prioritas Lansia
                    </Badge>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>

          {jadwal.keterangan ? (
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5 text-xs text-slate-700">
              <span className="font-bold text-blue-950">Keterangan: </span>
              {jadwal.keterangan}
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-6 py-3.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCopySummary}
          >
            <Copy className="h-3.5 w-3.5 text-blue-700" />
            Salin Ringkasan
          </Button>
          <div className="flex items-center gap-2">
            {showAdminEdit ? (
              <Link
                href={`/admin/jadwal/${jadwal.id}/edit`}
                className={buttonClasses("primary", "sm")}
              >
                <Pencil className="h-3.5 w-3.5" />
                Ubah Jadwal
              </Link>
            ) : null}
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Tutup
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
