"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Clock, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { HARI_LIST } from "@/lib/constants";
import { getIndonesianDayName } from "@/lib/time";

interface FreeRoomFinderProps {
  initialHari: string;
  initialJamMulai: string;
  initialJamSelesai: string;
  initialMinKapasitas?: string;
}

function getCurrentJakartaSlot(): {
  hari: string;
  jamMulai: string;
  jamSelesai: string;
} {
  const day = getIndonesianDayName();
  const hari = day === "Minggu" ? "Senin" : day;

  const now = new Date();
  const jakarta = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);

  const [hh, mm] = jakarta.split(":").map(Number);
  const startMinutes = (hh ?? 7) * 60 + (mm ?? 30);
  const clampedStart = Math.max(6 * 60, Math.min(startMinutes, 19 * 60));
  const clampedEnd = Math.min(clampedStart + 100, 22 * 60);

  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    hari,
    jamMulai: `${pad(Math.floor(clampedStart / 60))}:${pad(clampedStart % 60)}`,
    jamSelesai: `${pad(Math.floor(clampedEnd / 60))}:${pad(clampedEnd % 60)}`,
  };
}

export function FreeRoomFinder({
  initialHari,
  initialJamMulai,
  initialJamSelesai,
  initialMinKapasitas = "",
}: FreeRoomFinderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [hari, setHari] = React.useState(initialHari);
  const [jamMulai, setJamMulai] = React.useState(initialJamMulai);
  const [jamSelesai, setJamSelesai] = React.useState(initialJamSelesai);
  const [minKapasitas, setMinKapasitas] = React.useState(initialMinKapasitas);

  function pushQuery(nextVals: {
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    minKapasitas: string;
  }) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("hari", nextVals.hari);
    params.set("jamMulai", nextVals.jamMulai);
    params.set("jamSelesai", nextVals.jamSelesai);
    if (nextVals.minKapasitas) params.set("minKapasitas", nextVals.minKapasitas);
    else params.delete("minKapasitas");

    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushQuery({ hari, jamMulai, jamSelesai, minKapasitas });
  }

  function handleNowPreset() {
    const nowSlot = getCurrentJakartaSlot();
    setHari(nowSlot.hari);
    setJamMulai(nowSlot.jamMulai);
    setJamSelesai(nowSlot.jamSelesai);
    pushQuery({
      hari: nowSlot.hari,
      jamMulai: nowSlot.jamMulai,
      jamSelesai: nowSlot.jamSelesai,
      minKapasitas,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-blue-950">
            Filter Pencarian Ruang Kosong
          </h2>
          <p className="text-xs text-slate-500">
            Tentukan hari dan rentang jam untuk menemukan ruangan yang 100%
            tersedia.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={handleNowPreset}>
          <Clock className="h-3.5 w-3.5" />
          Ruang Kosong Saat Ini
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Select
          label="Hari"
          value={hari}
          onChange={(e) => setHari(e.target.value)}
          options={HARI_LIST.map((h) => ({ value: h, label: h }))}
          required
        />

        <Input
          label="Jam Mulai"
          type="time"
          value={jamMulai}
          onChange={(e) => setJamMulai(e.target.value)}
          required
        />

        <Input
          label="Jam Selesai"
          type="time"
          value={jamSelesai}
          onChange={(e) => setJamSelesai(e.target.value)}
          required
        />

        <Input
          label="Kapasitas Minimal"
          type="number"
          min={1}
          max={500}
          placeholder="Contoh: 30"
          value={minKapasitas}
          onChange={(e) => setMinKapasitas(e.target.value)}
        />

        <div className="flex items-end">
          <Button type="submit" variant="primary" className="w-full">
            <Search className="h-4 w-4" />
            Cari Ruang Kosong
          </Button>
        </div>
      </div>
    </form>
  );
}
