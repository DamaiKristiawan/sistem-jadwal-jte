"use client";

import { Accessibility } from "lucide-react";
import { Select } from "@/components/ui/select";

export interface DosenOption {
  id: string;
  nama: string;
  status: string;
  isLansia?: boolean;
}

interface DosenTeamFieldsProps {
  dosenList: DosenOption[];
  pjId: string;
  pd1Id: string;
  pd2Id: string;
  pd3Id: string;
  onChange: (field: "pjId" | "pd1Id" | "pd2Id" | "pd3Id", value: string) => void;
  disabled?: boolean;
  error?: string;
}

export function DosenTeamFields({
  dosenList,
  pjId,
  pd1Id,
  pd2Id,
  pd3Id,
  onChange,
  disabled = false,
  error,
}: DosenTeamFieldsProps) {
  function buildOptions(currentVal: string, others: string[]) {
    const taken = new Set(others.filter(Boolean));
    return dosenList.map((d) => {
      const tags: string[] = [];
      if (d.isLansia) tags.push("Prioritas Lansia");
      if (d.status !== "AKTIF") tags.push(d.status);
      return {
        value: d.id,
        label: tags.length > 0 ? `${d.nama} (${tags.join(" • ")})` : d.nama,
        disabled: d.id !== currentVal && taken.has(d.id),
      };
    });
  }

  const selectedIds = new Set([pjId, pd1Id, pd2Id, pd3Id].filter(Boolean));
  const lansiaSelected = dosenList.filter(
    (d) => selectedIds.has(d.id) && d.isLansia
  );

  return (
    <div className="space-y-3 rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950">
            Tim Dosen Pengampu (Maksimal 4 Peran)
          </h3>
          <p className="text-[11px] text-slate-600">
            Pilih Penanggung Jawab (PJ) dan maksimal 3 Dosen Pendamping (PD1–PD3).
          </p>
        </div>
        {lansiaSelected.length > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold text-amber-900 ring-1 ring-amber-300">
            <Accessibility className="h-3.5 w-3.5 text-amber-700" />
            Prioritas Lansia Aktif ({lansiaSelected.map((d) => d.nama).join(", ")})
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label="Penanggung Jawab (PJ)"
          required
          disabled={disabled}
          value={pjId}
          onChange={(e) => onChange("pjId", e.target.value)}
          placeholder="Pilih Dosen PJ"
          options={buildOptions(pjId, [pd1Id, pd2Id, pd3Id])}
          error={error}
        />

        <Select
          label="Pendamping 1 (PD1)"
          disabled={disabled}
          value={pd1Id}
          onChange={(e) => onChange("pd1Id", e.target.value)}
          placeholder="Tidak Ada (Opsional)"
          options={buildOptions(pd1Id, [pjId, pd2Id, pd3Id])}
        />

        <Select
          label="Pendamping 2 (PD2)"
          disabled={disabled}
          value={pd2Id}
          onChange={(e) => onChange("pd2Id", e.target.value)}
          placeholder="Tidak Ada (Opsional)"
          options={buildOptions(pd2Id, [pjId, pd1Id, pd3Id])}
        />

        <Select
          label="Pendamping 3 (PD3)"
          disabled={disabled}
          value={pd3Id}
          onChange={(e) => onChange("pd3Id", e.target.value)}
          placeholder="Tidak Ada (Opsional)"
          options={buildOptions(pd3Id, [pjId, pd1Id, pd2Id])}
        />
      </div>
    </div>
  );
}
