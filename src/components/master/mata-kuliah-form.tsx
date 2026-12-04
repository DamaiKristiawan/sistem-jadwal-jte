"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import {
  createMataKuliahAction,
  updateMataKuliahAction,
} from "@/actions/mata-kuliah";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SEMESTER_LIST, SIFAT_PRODI_LIST } from "@/lib/constants";

interface MataKuliahFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    kode: string;
    nama: string;
    sks: number;
    semester: number;
    sifatProdi: string;
    jumlahPeserta: number;
  };
}

export function MataKuliahForm({ mode, initialData }: MataKuliahFormProps) {
  const router = useRouter();
  const [kode, setKode] = React.useState(initialData?.kode ?? "");
  const [nama, setNama] = React.useState(initialData?.nama ?? "");
  const [sks, setSks] = React.useState(String(initialData?.sks ?? 3));
  const [semester, setSemester] = React.useState(
    String(initialData?.semester ?? 1)
  );
  const [sifatProdi, setSifatProdi] = React.useState(
    initialData?.sifatProdi ?? SIFAT_PRODI_LIST[0]
  );
  const [jumlahPeserta, setJumlahPeserta] = React.useState(
    String(initialData?.jumlahPeserta ?? 40)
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
      sks: Number(sks),
      semester: Number(semester),
      sifatProdi,
      jumlahPeserta: Number(jumlahPeserta || 0),
    };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateMataKuliahAction(initialData.id, payload)
          : await createMataKuliahAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/mata-kuliah");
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
          label="Kode Mata Kuliah"
          required
          placeholder="Contoh: TE101"
          value={kode}
          onChange={(e) => setKode(e.target.value)}
          error={fieldErrors.kode?.[0]}
        />
        <Input
          label="Nama Mata Kuliah"
          required
          placeholder="Contoh: Rangkaian Listrik I"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={fieldErrors.nama?.[0]}
        />
        <Select
          label="Jumlah SKS"
          required
          value={sks}
          onChange={(e) => setSks(e.target.value)}
          options={[
            { value: "1", label: "1 SKS (50 menit)" },
            { value: "2", label: "2 SKS (100 menit)" },
            { value: "3", label: "3 SKS (150 menit)" },
            { value: "4", label: "4 SKS (200 menit)" },
            { value: "5", label: "5 SKS (250 menit)" },
            { value: "6", label: "6 SKS (300 menit)" },
          ]}
          error={fieldErrors.sks?.[0]}
        />
        <Select
          label="Semester"
          required
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
          options={SEMESTER_LIST.map((s) => ({
            value: String(s),
            label: `Semester ${s}`,
          }))}
          error={fieldErrors.semester?.[0]}
        />
        <Select
          label="Sifat / Prodi"
          required
          value={sifatProdi}
          onChange={(e) => setSifatProdi(e.target.value)}
          options={SIFAT_PRODI_LIST.map((sp) => ({ value: sp, label: sp }))}
          error={fieldErrors.sifatProdi?.[0]}
        />
        <Input
          label="Estimasi Jumlah Peserta"
          type="number"
          min={0}
          max={1000}
          placeholder="Contoh: 40"
          hint="Digunakan sebagai acuan rekomendasi ruangan"
          value={jumlahPeserta}
          onChange={(e) => setJumlahPeserta(e.target.value)}
          error={fieldErrors.jumlahPeserta?.[0]}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link
          href="/admin/mata-kuliah"
          className={buttonClasses("outline", "md")}
        >
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Mata Kuliah"}
        </Button>
      </div>
    </form>
  );
}
