import { AlertTriangle, Users } from "lucide-react";
import type { CapacityCheck } from "@/types";

interface CapacityAlertProps {
  capacity: CapacityCheck | null | undefined;
}

export function CapacityAlert({ capacity }: CapacityAlertProps) {
  if (!capacity) return null;

  const { ruangan, totalMahasiswa, exceeded } = capacity;

  if (exceeded) {
    const kurang = totalMahasiswa - ruangan.kapasitas;
    return (
      <div
        role="alert"
        className="rounded-xl border-2 border-orange-500 bg-orange-50 p-4 text-orange-950 shadow-sm"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-orange-900">
              Kapasitas Ruangan Tidak Cukup
            </p>
            <p className="text-xs text-orange-800">
              Total {totalMahasiswa} mahasiswa melebihi kapasitas ruang{" "}
              {ruangan.kode} ({ruangan.kapasitas} kursi), kurang {kurang} kursi.
              Pilih ruangan yang lebih besar atau kurangi kelas gabungan. Tombol
              simpan dinonaktifkan sampai kapasitas mencukupi.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-700">
      <Users className="h-4 w-4 shrink-0 text-blue-700" />
      <span>
        Kapasitas cukup: <strong>{totalMahasiswa}</strong>{" "}
        {capacity.source === "MATA_KULIAH"
          ? "(estimasi peserta mata kuliah)"
          : "(total peserta kelas)"}{" "}
        dari <strong>{ruangan.kapasitas}</strong> kursi di ruang{" "}
        <strong>{ruangan.kode}</strong>.
      </span>
    </div>
  );
}