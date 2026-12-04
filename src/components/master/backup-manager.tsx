"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  DatabaseBackup,
  Download,
  FileJson,
  RotateCcw,
  Upload,
} from "lucide-react";
import { restoreBackupAction } from "@/actions/backup";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { BackupMetadata } from "@/types";

interface BackupSummary {
  tahunAkademik: number;
  ruangan: number;
  dosen: number;
  mataKuliah: number;
  slotJam: number;
  jadwal: number;
  jadwalKelas: number;
  pengguna: number;
}

interface BackupManagerProps {
  summary: BackupSummary;
}

interface ParsedBackupPreview {
  raw: unknown;
  metadata: BackupMetadata;
}

export function BackupManager({ summary }: BackupManagerProps) {
  const router = useRouter();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const [preview, setPreview] = React.useState<ParsedBackupPreview | null>(null);
  const [fileName, setFileName] = React.useState<string>("");
  const [restoreMode, setRestoreMode] = React.useState<"merge" | "replace">(
    "merge"
  );
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [restoring, setRestoring] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const statItems = [
    { label: "Tahun Akademik", count: summary.tahunAkademik },
    { label: "Ruangan", count: summary.ruangan },
    { label: "Dosen", count: summary.dosen },
    { label: "Mata Kuliah", count: summary.mataKuliah },
    { label: "Slot Jam", count: summary.slotJam },
    { label: "Jadwal Kuliah", count: summary.jadwal },
    { label: "Kelas Jadwal", count: summary.jadwalKelas },
    { label: "Akun Pengelola", count: summary.pengguna },
  ];

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFeedback(null);
    setPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const meta = parsed.metadata as BackupMetadata | undefined;

      if (!meta || meta.appName !== "sistem-jadwal-jte" || !parsed.data) {
        setFeedback({
          type: "error",
          message:
            "Berkas JSON bukan snapshot backup resmi Sistem Jadwal JTE.",
        });
        return;
      }

      setPreview({ raw: parsed, metadata: meta });
    } catch {
      setFeedback({
        type: "error",
        message: "Gagal membaca berkas JSON. Pastikan format berkas valid.",
      });
    }
  }

  async function handleConfirmRestore() {
    if (!preview) return;
    setRestoring(true);
    setFeedback(null);

    try {
      const res = await restoreBackupAction(preview.raw, restoreMode);
      if (!res.ok) {
        setFeedback({ type: "error", message: res.message });
      } else {
        setFeedback({ type: "success", message: res.message });
        setPreview(null);
        setFileName("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        router.refresh();
      }
    } finally {
      setRestoring(false);
      setConfirmOpen(false);
    }
  }

  return (
    <div className="space-y-6">
      {feedback ? (
        <Alert
          variant={feedback.type === "success" ? "success" : "error"}
          title={
            feedback.type === "success"
              ? "Pemulihan Data Berhasil"
              : "Gagal Memproses Backup"
          }
        >
          {feedback.message}
        </Alert>
      ) : null}

      {/* Ringkasan Data Saat Ini */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-blue-950">
              Ringkasan Basis Data Saat Ini
            </h2>
            <p className="text-xs text-slate-500">
              Jumlah entitas aktif yang akan disertakan dalam pencadangan.
            </p>
          </div>
          <Badge variant="info">Format JSON Terstruktur</Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3"
            >
              <p className="text-[11px] font-semibold text-slate-500 uppercase">
                {item.label}
              </p>
              <p className="mt-0.5 text-2xl font-extrabold text-blue-950">
                {item.count}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Panel Unduh & Pulihkan */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                <DatabaseBackup className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-blue-950">
                  Unduh Cadangan Data (Backup)
                </h2>
                <p className="text-xs text-slate-500">
                  Simpan salinan lengkap data induk dan jadwal perkuliahan.
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              Berkas cadangan berformat <code>.json</code> mencakup Tahun
              Akademik, Ruangan, Dosen, Mata Kuliah, Slot Jam, Jadwal Kuliah,
              dan pembagian Kelas. Demi keamanan, kata sandi akun pengguna tidak
              disertakan dalam berkas ekspor.
            </p>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <a
              href="/api/admin/backup"
              download
              className={buttonClasses("primary", "md", "w-full sm:w-auto")}
            >
              <Download className="h-4 w-4" />
              Unduh Snapshot Backup (.json)
            </a>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <RotateCcw className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-blue-950">
                Pemulihan Data (Recovery)
              </h2>
              <p className="text-xs text-slate-500">
                Unggah berkas backup JSON untuk memulihkan jadwal &amp; data
                induk.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                Pilih Berkas Backup (.json)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-blue-700 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-blue-800"
              />
            </label>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                  restoreMode === "merge"
                    ? "border-blue-600 bg-blue-50/70"
                    : "border-slate-200 hover:border-blue-300"
                }`}
              >
                <input
                  type="radio"
                  name="restoreMode"
                  value="merge"
                  checked={restoreMode === "merge"}
                  onChange={() => setRestoreMode("merge")}
                  className="mt-0.5 accent-blue-700"
                />
                <div>
                  <p className="font-bold text-blue-950">Mode Gabung (Aman)</p>
                  <p className="text-[11px] text-slate-600">
                    Menambahkan/memperbarui data dari backup tanpa menghapus
                    data baru.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                  restoreMode === "replace"
                    ? "border-amber-600 bg-amber-50/70"
                    : "border-slate-200 hover:border-amber-300"
                }`}
              >
                <input
                  type="radio"
                  name="restoreMode"
                  value="replace"
                  checked={restoreMode === "replace"}
                  onChange={() => setRestoreMode("replace")}
                  className="mt-0.5 accent-amber-600"
                />
                <div>
                  <p className="font-bold text-amber-950">
                    Mode Timpa Penuh
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Mengganti seluruh jadwal &amp; data induk sesuai isi berkas
                    backup.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {preview ? (
            <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 font-bold text-blue-950">
                  <FileJson className="h-4 w-4 text-blue-700" />
                  {fileName}
                </span>
                <Badge variant="info">
                  {new Date(preview.metadata.exportedAt).toLocaleString("id-ID")}
                </Badge>
              </div>
              <p className="text-slate-600">
                Isi snapshot: {preview.metadata.counts.jadwal} jadwal,{" "}
                {preview.metadata.counts.mataKuliah} mata kuliah,{" "}
                {preview.metadata.counts.ruangan} ruangan,{" "}
                {preview.metadata.counts.dosen} dosen.
              </p>
              <Button
                type="button"
                variant={restoreMode === "replace" ? "danger" : "primary"}
                size="sm"
                onClick={() => setConfirmOpen(true)}
              >
                <Upload className="h-3.5 w-3.5" />
                Pulihkan Data Sekarang
              </Button>
            </div>
          ) : null}
        </section>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => !restoring && setConfirmOpen(false)}
        title="Konfirmasi Pemulihan Basis Data"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={restoring}
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant={restoreMode === "replace" ? "danger" : "primary"}
              size="sm"
              loading={restoring}
              onClick={handleConfirmRestore}
            >
              Ya, Pulihkan Data
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 text-sm text-slate-700">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1.5">
            <p>
              Anda akan menjalankan pemulihan data menggunakan mode{" "}
              <strong>
                {restoreMode === "replace" ? "Timpa Penuh" : "Gabung (Upsert)"}
              </strong>
              .
            </p>
            {restoreMode === "replace" ? (
              <p className="text-xs text-red-700">
                Perhatian: Seluruh jadwal dan data induk saat ini akan digantikan
                oleh isi berkas backup. Pastikan Anda sudah mengunduh cadangan
                terbaru terlebih dahulu.
              </p>
            ) : null}
          </div>
        </div>
      </Modal>
    </div>
  );
}
