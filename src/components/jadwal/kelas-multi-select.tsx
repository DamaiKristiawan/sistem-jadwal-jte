"use client";

import { Check } from "lucide-react";
import { KELAS_LIST } from "@/lib/constants";

interface KelasMultiSelectProps {
  value: string[];
  onChange: (next: string[]) => void;
  disabled?: boolean;
  error?: string;
}

export function KelasMultiSelect({
  value,
  onChange,
  disabled = false,
  error,
}: KelasMultiSelectProps) {
  function toggleKelas(kelas: string) {
    if (disabled) return;
    if (value.includes(kelas)) {
      onChange(value.filter((k) => k !== kelas));
    } else {
      onChange([...value, kelas]);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="block text-xs font-semibold uppercase tracking-wide text-slate-700">
          Kelas Paralel (Gabungan) <span className="text-red-600">*</span>
        </span>
        <span className="text-[11px] font-medium text-blue-700">
          Dipilih: {value.length > 0 ? value.join(", ") : "Belum ada"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {KELAS_LIST.map((kelas) => {
          const checked = value.includes(kelas);
          return (
            <button
              key={kelas}
              type="button"
              disabled={disabled}
              onClick={() => toggleKelas(kelas)}
              aria-pressed={checked}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
                checked
                  ? "border-blue-700 bg-blue-700 text-white shadow-xs"
                  : "border-slate-200/90 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-900"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border ${
                  checked
                    ? "border-white bg-white text-blue-700"
                    : "border-slate-300 bg-white"
                }`}
              >
                {checked ? <Check className="h-3 w-3 stroke-[3]" /> : null}
              </span>
              Kelas {kelas}
            </button>
          );
        })}
      </div>

      {error ? <p className="text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}
