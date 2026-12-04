"use client";

import { Clock, Info } from "lucide-react";
import type { DurationCheck } from "@/types";

interface DurationAlertProps {
  duration: DurationCheck | null | undefined;
}

export function DurationAlert({ duration }: DurationAlertProps) {
  if (!duration) return null;

  if (duration.isShort) {
    return (
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950"
      >
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <div>
          <p className="font-bold text-amber-900">
            Perhatian Durasi Slot Jam ({duration.slotMinutes} menit vs{" "}
            {duration.requiredMinutes} menit ideal)
          </p>
          <p className="mt-0.5 text-amber-800">
            Mata kuliah berbobot <strong>{duration.sks} SKS</strong> idealnya
            memerlukan alokasi{" "}
            <strong>{duration.requiredMinutes} menit</strong> (50 menit/SKS).
            Slot yang dipilih berdurasi{" "}
            <strong>{duration.slotMinutes} menit</strong>. Anda tetap dapat
            menyimpan atau memilih slot lain / menyesuaikan durasi di menu Slot
            Jam.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/50 px-4 py-2.5 text-xs font-medium text-blue-900">
      <Info className="h-4 w-4 shrink-0 text-blue-700" />
      <span>
        Durasi slot sesuai: <strong>{duration.slotMinutes} menit</strong>{" "}
        memenuhi kebutuhan <strong>{duration.sks} SKS</strong> (
        {duration.requiredMinutes} menit).
      </span>
    </div>
  );
}
