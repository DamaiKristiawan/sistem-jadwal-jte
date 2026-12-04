"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { createRuanganAction, updateRuanganAction } from "@/actions/ruangan";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { JENIS_RUANGAN_LIST } from "@/lib/constants";

interface RuanganFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    kode: string;
    nama: string;
    lokasi: string;
    jenis: string;
    lantai?: number;
    aksesLansia?: boolean;
    kapasitas: number;
  };
}

export function RuanganForm({ mode, initialData }: RuanganFormProps) {
  const router = useRouter();
  const [kode, setKode] = React.useState(initialData?.kode ?? "");
  const [nama, setNama] = React.useState(initialData?.nama ?? "");
  const [lokasi, setLokasi] = React.useState(initialData?.lokasi ?? "");
  const [jenis, setJenis] = React.useState(
    initialData?.jenis || JENIS_RUANGAN_LIST[0]
  );
  const [lantai, setLantai] = React.useState(
    String(initialData?.lantai ?? 1)
  );
  const [aksesLansia, setAksesLansia] = React.useState(
    initialData?.aksesLansia ?? true
  );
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
      lokasi,
      jenis,
      lantai: Number(lantai || 1),
      aksesLansia,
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
        <Select
          label="Jenis Ruangan"
          required
          value={jenis}
          onChange={(e) => setJenis(e.target.value)}
          options={JENIS_RUANGAN_LIST.map((j) => ({ value: j, label: j }))}
          error={fieldErrors.jenis?.[0]}
        />
        <Input
          label="Kapasitas Maksimum (Kursi)"
          type="number"
          min={1}
          max={500}
          required
          value={kapasitas}
          onChange={(e) => setKapasitas(e.target.value)}
          error={fieldErrors.kapasitas?.[0]}
        />
        <Input
          label="Lantai"
          type="number"
          min={1}
          max={20}
          required
          value={lantai}
          onChange={(e) => {
            const val = e.target.value;
            setLantai(val);
            if (mode === "create") {
              setAksesLansia(Number(val) === 1);
            }
          }}
          error={fieldErrors.lantai?.[0]}
        />
        <Input
          label="Lokasi Ruangan"
          placeholder="Contoh: Gedung H Lt. 1, Fakultas Teknik UNILA"
          value={lokasi}
          onChange={(e) => setLokasi(e.target.value)}
          error={fieldErrors.lokasi?.[0]}
        />
        <div className="sm:col-span-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-sm transition-colors hover:bg-emerald-50">
            <input
              type="checkbox"
              checked={aksesLansia}
              onChange={(e) => setAksesLansia(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600"
            />
            <div>
              <p className="font-semibold text-slate-900">
                Ramah Akses Dosen Lansia
              </p>
              <p className="text-xs text-slate-600">
                Centang jika ruangan berada di lantai dasar atau memiliki akses
                lift yang mudah dijangkau oleh dosen lansia.
              </p>
            </div>
          </label>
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
