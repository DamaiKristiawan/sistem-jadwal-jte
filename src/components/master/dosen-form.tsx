"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { createDosenAction, updateDosenAction } from "@/actions/dosen";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface DosenFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    nama: string;
    nip: string | null;
    status: string;
    isLansia?: boolean;
  };
}

export function DosenForm({ mode, initialData }: DosenFormProps) {
  const router = useRouter();
  const [nama, setNama] = React.useState(initialData?.nama ?? "");
  const [nip, setNip] = React.useState(initialData?.nip ?? "");
  const [status, setStatus] = React.useState(initialData?.status ?? "AKTIF");
  const [isLansia, setIsLansia] = React.useState(
    initialData?.isLansia ?? false
  );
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

    const payload = { nama, nip, status, isLansia };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateDosenAction(initialData.id, payload)
          : await createDosenAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/dosen");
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

      <div className="space-y-4">
        <Input
          label="Nama Lengkap & Gelar"
          required
          placeholder="Contoh: Dr. Ir. Ahmad Fauzi, M.T."
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={fieldErrors.nama?.[0]}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="NIP (Opsional)"
            placeholder="Contoh: 197501102000031001"
            value={nip}
            onChange={(e) => setNip(e.target.value)}
            error={fieldErrors.nip?.[0]}
          />
          <Select
            label="Status"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: "AKTIF", label: "Aktif" },
              { value: "CUTI", label: "Cuti / Tugas Belajar" },
              { value: "NONAKTIF", label: "Nonaktif" },
            ]}
            error={fieldErrors.status?.[0]}
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 text-sm transition-colors hover:bg-amber-50">
          <input
            type="checkbox"
            checked={isLansia}
            onChange={(e) => setIsLansia(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-amber-600"
          />
          <div>
            <p className="font-semibold text-slate-900">
              Prioritas Dosen Lansia / Kondisi Khusus
            </p>
            <p className="text-xs text-slate-600">
              Sistem akan otomatis memprioritaskan penempatan ruang lantai dasar
              atau ruangan ramah akses saat menyusun jadwal dosen ini.
            </p>
          </div>
        </label>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link href="/admin/dosen" className={buttonClasses("outline", "md")}>
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Dosen"}
        </Button>
      </div>
    </form>
  );
}
