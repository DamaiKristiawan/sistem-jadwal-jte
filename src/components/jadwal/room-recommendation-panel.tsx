"use client";

import * as React from "react";
import {
  Accessibility,
  Building2,
  Check,
  Loader2,
  MapPin,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { RoomPriorityTier, RoomRecommendation } from "@/types";

interface RoomRecommendationPanelProps {
  tahunAkademikId?: string;
  slotJamId?: string;
  customHari?: string;
  customJamMulai?: string;
  customJamSelesai?: string;
  mataKuliahId?: string;
  totalPeserta: number;
  pjId?: string;
  pd1Id?: string | null;
  pd2Id?: string | null;
  pd3Id?: string | null;
  selectedRuanganId: string;
  excludeJadwalId?: string;
  onSelectRoom: (ruanganId: string) => void;
}

const TIER_BADGE: Record<
  RoomPriorityTier,
  { variant: "success" | "info" | "danger"; border: string }
> = {
  UTAMA: {
    variant: "success",
    border: "border-emerald-200 bg-emerald-50/40",
  },
  ALTERNATIF: {
    variant: "info",
    border: "border-blue-200 bg-blue-50/30",
  },
  TIDAK_MEMENUHI: {
    variant: "danger",
    border: "border-slate-200 bg-slate-50/60 opacity-80",
  },
};

export function RoomRecommendationPanel({
  tahunAkademikId,
  slotJamId,
  customHari,
  customJamMulai,
  customJamSelesai,
  mataKuliahId,
  totalPeserta,
  pjId,
  pd1Id,
  pd2Id,
  pd3Id,
  selectedRuanganId,
  excludeJadwalId,
  onSelectRoom,
}: RoomRecommendationPanelProps) {
  const [loading, setLoading] = React.useState(false);
  const [items, setItems] = React.useState<RoomRecommendation[]>([]);
  const [effectivePeserta, setEffectivePeserta] = React.useState(0);
  const [preferredJenis, setPreferredJenis] = React.useState("Ruang Kuliah");
  const [slotChecked, setSlotChecked] = React.useState(false);
  const [hasDosenLansia, setHasDosenLansia] = React.useState(false);
  const [dosenLansiaNames, setDosenLansiaNames] = React.useState<string[]>([]);

  React.useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/jadwal/recommend-rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            tahunAkademikId: tahunAkademikId || undefined,
            slotJamId: slotJamId || undefined,
            customHari: !slotJamId ? customHari || undefined : undefined,
            customJamMulai: !slotJamId
              ? customJamMulai || undefined
              : undefined,
            customJamSelesai: !slotJamId
              ? customJamSelesai || undefined
              : undefined,
            mataKuliahId: mataKuliahId || undefined,
            totalPeserta: totalPeserta > 0 ? totalPeserta : undefined,
            pjId: pjId || undefined,
            pd1Id: pd1Id || null,
            pd2Id: pd2Id || null,
            pd3Id: pd3Id || null,
            excludeJadwalId,
          }),
        });
        if (!res.ok) return;
        const json = await res.json();
        if (json.ok && Array.isArray(json.recommendations)) {
          setItems(json.recommendations);
          setEffectivePeserta(json.targetPeserta ?? 0);
          setPreferredJenis(json.preferredJenis ?? "Ruang Kuliah");
          setSlotChecked(Boolean(json.slotChecked));
          setHasDosenLansia(Boolean(json.hasDosenLansia));
          setDosenLansiaNames(
            Array.isArray(json.dosenLansiaNames) ? json.dosenLansiaNames : []
          );
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        setLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    tahunAkademikId,
    slotJamId,
    customHari,
    customJamMulai,
    customJamSelesai,
    mataKuliahId,
    totalPeserta,
    pjId,
    pd1Id,
    pd2Id,
    pd3Id,
    excludeJadwalId,
  ]);

  if (items.length === 0 && !loading) return null;

  const topItems = items.slice(0, 6);

  return (
    <div className="space-y-3.5 rounded-xl border border-blue-200/80 bg-slate-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
            <SlidersHorizontal className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-950">
              Rekomendasi &amp; Prioritas Penempatan Ruangan
            </h3>
            <p className="text-xs text-slate-600">
              {effectivePeserta > 0
                ? `${effectivePeserta} peserta • Preferensi: ${preferredJenis}`
                : `Preferensi: ${preferredJenis} • Isi peserta untuk akurasi kapasitas`}
              {slotChecked
                ? " • Slot waktu terverifikasi"
                : " • Pilih waktu untuk cek ketersediaan"}
            </p>
          </div>
        </div>
        {loading ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Menghitung prioritas...
          </span>
        ) : null}
      </div>

      {hasDosenLansia ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
          <Accessibility className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold text-amber-900">
              Prioritas Dosen Lansia Aktif ({dosenLansiaNames.join(", ")})
            </p>
            <p className="text-[11px] text-amber-800">
              Ruangan lantai dasar / ramah akses diprioritaskan paling atas agar
              dosen tidak perlu naik tangga ke lantai tinggi.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {topItems.map((rec) => {
          const style = TIER_BADGE[rec.priorityTier];
          const isSelected = rec.ruangan.id === selectedRuanganId;
          const canSelect = rec.isAvailable && rec.isCapacityEnough;

          return (
            <div
              key={rec.ruangan.id}
              className={`flex flex-col justify-between rounded-xl border bg-white p-3.5 transition-all ${
                isSelected
                  ? "border-blue-700 bg-blue-50/70 ring-2 ring-blue-600/20"
                  : style.border
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-400">
                        #{rec.priorityRank}
                      </span>
                      <span className="font-mono text-sm font-bold text-blue-950">
                        {rec.ruangan.kode}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        Lt. {rec.ruangan.lantai}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-700">
                      {rec.ruangan.nama}
                    </p>
                  </div>
                  <Badge variant={style.variant}>{rec.priorityLabel}</Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3 w-3 text-blue-600" />
                    {rec.ruangan.jenis}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3 w-3 text-blue-600" />
                    {rec.ruangan.kapasitas} kursi
                  </span>
                  {rec.ruangan.aksesLansia ? (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                      <Accessibility className="h-3 w-3" />
                      Ramah Lansia
                    </span>
                  ) : null}
                  {rec.ruangan.lokasi ? (
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {rec.ruangan.lokasi}
                    </span>
                  ) : null}
                </div>

                <p className="text-[11px] leading-snug text-slate-600">
                  {rec.reason}
                </p>

                {rec.utilizationPercent !== null && rec.isCapacityEnough ? (
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${
                        rec.priorityTier === "UTAMA"
                          ? "bg-emerald-500"
                          : "bg-blue-500"
                      }`}
                      style={{ width: `${rec.utilizationPercent}%` }}
                    />
                  </div>
                ) : null}
              </div>

              <div className="mt-3 border-t border-slate-200/70 pt-2">
                <Button
                  type="button"
                  size="sm"
                  variant={
                    isSelected ? "primary" : canSelect ? "secondary" : "outline"
                  }
                  className="w-full"
                  disabled={!canSelect && !isSelected}
                  onClick={() => onSelectRoom(rec.ruangan.id)}
                >
                  {isSelected ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Ruangan Terpilih
                    </>
                  ) : canSelect ? (
                    "Pilih Ruangan Ini"
                  ) : (
                    rec.priorityLabel
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
