"use client";

import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ConflictItem } from "@/types";

interface ConflictAlertProps {
  isChecking: boolean;
  hasConflict: boolean;
  conflicts: ConflictItem[];
  readyToCheck: boolean;
}

const CONFLICT_TYPE_LABEL: Record<ConflictItem["type"], string> = {
  RUANGAN: "Bentrok Ruangan",
  DOSEN: "Bentrok Dosen",
  KELAS: "Bentrok Kelas / Semester",
  MATA_KULIAH: "Bentrok Mata Kuliah",
};

export function ConflictAlert({
  isChecking,
  hasConflict,
  conflicts,
  readyToCheck,
}: ConflictAlertProps) {
  if (isChecking) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs font-medium text-blue-800">
        <Loader2 className="h-4 w-4 animate-spin text-blue-700" />
        Memeriksa ketersediaan ruangan, dosen, dan kelas secara langsung...
      </div>
    );
  }

  if (hasConflict && conflicts.length > 0) {
    return (
      <div
        role="alert"
        className="rounded-xl border-2 border-red-500 bg-red-50 p-4 text-red-950 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div>
              <p className="text-sm font-bold text-red-900">
                Jadwal Bentrok Terdeteksi! ({conflicts.length} konflik)
              </p>
              <p className="text-xs text-red-700">
                Ruangan, dosen, atau kelas tersebut sudah terjadwal pada hari
                dan jam yang sama. Tombol simpan dinonaktifkan sampai konflik
                diselesaikan.
              </p>
            </div>

            <ul className="space-y-2">
              {conflicts.map((conflict, idx) => (
                <li
                  key={`${conflict.type}-${conflict.existingSchedule.id}-${idx}`}
                  className="rounded-lg border border-red-200 bg-white px-3 py-2.5 text-xs"
                >
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <Badge variant="danger">
                      {CONFLICT_TYPE_LABEL[conflict.type]}
                    </Badge>
                    <span className="font-mono text-[11px] text-slate-500">
                      {conflict.existingSchedule.slotJam.hari},{" "}
                      {conflict.existingSchedule.slotJam.label}
                    </span>
                  </div>
                  <p className="font-medium text-red-950">{conflict.message}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (readyToCheck) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
        Tidak bentrok — ruangan, dosen, dan kelas tersedia pada slot waktu ini.
      </div>
    );
  }

  return null;
}
