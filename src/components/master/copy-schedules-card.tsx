"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Copy } from "lucide-react";
import { copySchedulesAction } from "@/actions/tahun-akademik";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { showToast } from "@/components/ui/toast";

interface TahunAkademikOption {
  id: string;
  nama: string;
  isActive: boolean;
}

interface CopySchedulesCardProps {
  items: TahunAkademikOption[];
}

export function CopySchedulesCard({ items }: CopySchedulesCardProps) {
  const router = useRouter();
  const activeItem = items.find((i) => i.isActive) ?? items[0];
  const otherItem = items.find((i) => i.id !== activeItem?.id) ?? items[1];

  const [sourceId, setSourceId] = React.useState(otherItem?.id ?? "");
  const [targetId, setTargetId] = React.useState(activeItem?.id ?? "");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (items.length < 2) return null;

  async function handleCopy(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await copySchedulesAction(sourceId, targetId);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      showToast(res.message, "success");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleCopy}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <div>
        <h2 className="text-base font-bold text-slate-900">
          Salin Jadwal Antar Semester
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Duplikasikan jadwal perkuliahan dari semester sebelumnya ke semester
          baru secara aman. Jadwal yang bentrok akan dilewati otomatis.
        </p>
      </div>

      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
        <Select
          label="Salin Dari (Semester Asal)"
          value={sourceId}
          onChange={(e) => setSourceId(e.target.value)}
          options={items.map((ta) => ({
            value: ta.id,
            label: ta.isActive ? `${ta.nama} (Aktif)` : ta.nama,
          }))}
          required
        />
        <Select
          label="Ke (Semester Tujuan)"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          options={items.map((ta) => ({
            value: ta.id,
            label: ta.isActive ? `${ta.nama} (Aktif)` : ta.nama,
          }))}
          required
        />
        <Button type="submit" loading={loading} variant="secondary">
          <Copy className="h-4 w-4" />
          Salin Jadwal
        </Button>
      </div>
    </form>
  );
}
