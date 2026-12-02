"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { createRuanganAction, updateRuanganAction } from "@/actions/ruangan";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface RuanganFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    kode: string;
    nama: string;
    kapasitas: number;
  };
}

export function RuanganForm({ mode, initialData }: RuanganFormProps) {
  const router = useRouter();
  const [kode, setKode] = React.useState(initialData?.kode ?? "");
  const [nama, setNama] = React.useState(initialData?.nama ?? "");
  const [kapasitas, setKapasitas] = React.useState(
    String(initialData?.kapasitas ?? 40)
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

    const payload = {
      kode,
      nama,
      kapasitas: Number(kapasitas),
    };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateRuanganAction(initialData.id, payload)
          : await createRuanganAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/ruangan");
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
        <Input
          label="Kode Ruangan"
          required
          placeholder="Contoh: H5, MEKTAN-3.1, LAB-KENDALI"
          value={kode}
          onChange={(e) => setKode(e.target.value)}
          error={fieldErrors.kode?.[0]}
        />
        <Input
          label="Nama Ruangan"
          required
          placeholder="Contoh: Ruang Kuliah H5"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={fieldErrors.nama?.[0]}
        />
        <div className="sm:col-span-2">
          <Input
            label="Kapasitas (Kursi)"
            type="number"
            min={1}
            max={500}
            required
            value={kapasitas}
            onChange={(e) => setKapasitas(e.target.value)}
            error={fieldErrors.kapasitas?.[0]}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link href="/admin/ruangan" className={buttonClasses("outline", "md")}>
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Ruangan"}
        </Button>
      </div>
    </form>
  );
}
