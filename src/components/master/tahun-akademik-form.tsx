"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Save } from "lucide-react";
import {
  activateTahunAkademikAction,
  createTahunAkademikAction,
  updateTahunAkademikAction,
} from "@/actions/tahun-akademik";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface TahunAkademikFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    nama: string;
    isActive: boolean;
  };
}

export function TahunAkademikForm({
  mode,
  initialData,
}: TahunAkademikFormProps) {
  const router = useRouter();
  const [nama, setNama] = React.useState(initialData?.nama ?? "");
  const [isActive, setIsActive] = React.useState(
    initialData?.isActive ?? false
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

    const payload = { nama, isActive };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateTahunAkademikAction(initialData.id, payload)
          : await createTahunAkademikAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/tahun-akademik");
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
          label="Nama Tahun Akademik / Semester"
          required
          placeholder="Contoh: Semester Ganjil 2026-2027"
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          error={fieldErrors.nama?.[0]}
        />

        <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-blue-200/80 bg-blue-50/50 px-4 py-3 text-sm transition-colors hover:bg-blue-50">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-blue-700"
          />
          <span className="font-medium text-blue-950">
            Jadikan Semester Aktif (semester lain otomatis dinonaktifkan)
          </span>
        </label>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link
          href="/admin/tahun-akademik"
          className={buttonClasses("outline", "md")}
        >
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Tahun Akademik"}
        </Button>
      </div>
    </form>
  );
}

export function ActivateTahunAkademikButton({ id }: { id: string }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function handleActivate() {
    startTransition(async () => {
      const res = await activateTahunAkademikAction(id);
      if (!res.ok) {
        alert(res.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      loading={isPending}
      onClick={handleActivate}
    >
      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
      Jadikan Aktif
    </Button>
  );
}
