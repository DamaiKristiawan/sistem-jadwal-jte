"use client";

import { Users } from "lucide-react";

interface KelasJumlahFieldsProps {
  kelas: string[];
  value: Record<string, string>;
  onChange: (kelas: string, value: string) => void;
  error?: string;
}

export function KelasJumlahFields({
  kelas,
  value,
  onChange,
  error,
}: KelasJumlahFieldsProps) {
  if (kelas.length === 0) return null;

  const total = kelas.reduce((sum, k) => {
    const n = parseInt(value[k] ?? "", 10);
    return sum + (Number.isFinite(n) && n > 0 ? n : 0);
  }, 0);

  return (
    <div className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase">
          <Users className="h-3.5 w-3.5 text-blue-700" />
          Jumlah Mahasiswa per Kelas
        </span>
        <span className="text-[11px] font-medium text-blue-700">
          Total: {total} mahasiswa
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kelas.map((k) => (
          <label key={k} className="block space-y-1">
            <span className="text-[11px] font-semibold text-slate-600">
              Kelas {k}
            </span>
            <input
              type="number"
              min={0}
              max={1000}
              inputMode="numeric"
              placeholder="0"
              value={value[k] ?? ""}
              onChange={(e) => onChange(k, e.target.value)}
              className="h-9 w-full rounded-lg border border-slate-200/90 bg-white px-2.5 text-sm text-slate-900 transition-colors focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </label>
        ))}
      </div>

      <p className="text-[11px] text-slate-500">
        Kosongkan atau isi 0 bila belum diketahui. Kapasitas ruangan hanya
        dicek jika jumlah diisi.
      </p>

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}