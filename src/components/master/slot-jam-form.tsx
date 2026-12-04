"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, Save } from "lucide-react";
import { createSlotJamAction, updateSlotJamAction } from "@/actions/slot-jam";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { HARI_LIST, SKS_DURASI_MENIT } from "@/lib/constants";
import {
  addMinutesToTime,
  formatDurationLabel,
  getSlotDurationMinutes,
  isValidTimeString,
} from "@/lib/time";

interface SlotJamFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    label: string;
  };
}

export function SlotJamForm({ mode, initialData }: SlotJamFormProps) {
  const router = useRouter();
  const [hari, setHari] = React.useState(initialData?.hari ?? HARI_LIST[0]);
  const [jamMulai, setJamMulai] = React.useState(
    initialData?.jamMulai ?? "07:30"
  );
  const [jamSelesai, setJamSelesai] = React.useState(
    initialData?.jamSelesai ?? "09:10"
  );
  const [label, setLabel] = React.useState(initialData?.label ?? "");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const payload = { hari, jamMulai, jamSelesai, label };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateSlotJamAction(initialData.id, payload)
          : await createSlotJamAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/slot-jam");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
    >
      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Hari"
          required
          value={hari}
          onChange={(e) => setHari(e.target.value)}
          options={HARI_LIST.map((h) => ({ value: h, label: h }))}
          error={fieldErrors.hari?.[0]}
        />
        <Input
          label="Label Tampilan (Opsional)"
          placeholder="Otomatis misal: 07.30-09.10"
          hint="Kosongkan untuk format otomatis HH.mm-HH.mm"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Input
          label="Jam Mulai"
          type="time"
          required
          value={jamMulai}
          onChange={(e) => setJamMulai(e.target.value)}
          error={fieldErrors.jamMulai?.[0]}
        />
        <Input
          label="Jam Selesai"
          type="time"
          required
          value={jamSelesai}
          onChange={(e) => setJamSelesai(e.target.value)}
          error={fieldErrors.jamSelesai?.[0]}
        />
      </div>

      <div className="space-y-2.5 rounded-xl border border-blue-100 bg-blue-50/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-950">
            <Clock className="h-3.5 w-3.5 text-blue-700" />
            Atur Durasi Otomatis Berdasarkan SKS (1 SKS = {SKS_DURASI_MENIT} menit)
          </span>
          {isValidTimeString(jamMulai) && isValidTimeString(jamSelesai) ? (
            <Badge variant="info">
              Durasi saat ini:{" "}
              {formatDurationLabel(getSlotDurationMinutes(jamMulai, jamSelesai))}
            </Badge>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4].map((sks) => {
            const mins = sks * SKS_DURASI_MENIT;
            return (
              <button
                key={sks}
                type="button"
                onClick={() => {
                  if (isValidTimeString(jamMulai)) {
                    setJamSelesai(addMinutesToTime(jamMulai, mins));
                  }
                }}
                className="cursor-pointer rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-800 transition-colors hover:border-blue-600 hover:bg-blue-700 hover:text-white"
              >
                {sks} SKS ({mins} mnt)
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link href="/admin/slot-jam" className={buttonClasses("outline", "md")}>
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Slot Jam"}
        </Button>
      </div>
    </form>
  );
}
