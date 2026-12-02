"use client";

import { Select } from "@/components/ui/select";

export interface DosenOption {
  id: string;
  nama: string;
  status: string;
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
    return dosenList.map((d) => ({
      value: d.id,
      label: d.status !== "AKTIF" ? `${d.nama} (${d.status})` : d.nama,
      disabled: d.id !== currentVal && taken.has(d.id),
    }));
  }

  return (
    <div className="space-y-3 rounded-xl border border-blue-200/80 bg-blue-50/40 p-4">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950">
          Tim Dosen Pengampu (Maksimal 4 Peran)
        </h3>
        <p className="text-[11px] text-slate-600">
          Pilih Penanggung Jawab (PJ) dan maksimal 3 Dosen Pendamping (PD1–PD3).
        </p>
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
