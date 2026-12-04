"use client";

import { useCallback, useState } from "react";
import type {
  CapacityCheck,
  ConflictCheckInput,
  ConflictItem,
  DurationCheck,
} from "@/types";

export function useConflictCheck() {
  const [isChecking, setIsChecking] = useState(false);
  const [hasConflict, setHasConflict] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [capacity, setCapacity] = useState<CapacityCheck | null>(null);
  const [duration, setDuration] = useState<DurationCheck | null>(null);

  const checkConflict = useCallback(
    async (payload: Partial<ConflictCheckInput>) => {
      // Tanpa slot jam (atau jam kustom) dan tanpa ruangan, tidak ada yang bisa dicek.
      const hasCustomSlot = Boolean(
        !payload.slotJamId &&
          payload.customHari &&
          payload.customJamMulai &&
          payload.customJamSelesai
      );
      if (!payload.slotJamId && !hasCustomSlot && !payload.ruanganId) {
        setHasConflict(false);
        setConflicts([]);
        setCapacity(null);
        setDuration(null);
        return {
          hasConflict: false,
          conflicts: [] as ConflictItem[],
          capacity: null as CapacityCheck | null,
          duration: null as DurationCheck | null,
        };
      }

      setIsChecking(true);
      try {
        const res = await fetch("/api/jadwal/check-conflict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const json = await res.json();
        const nextConflicts: ConflictItem[] = Array.isArray(json.conflicts)
          ? json.conflicts
          : [];
        const nextHasConflict = Boolean(json.hasConflict && nextConflicts.length > 0);
        const nextCapacity: CapacityCheck | null = json.capacity ?? null;
        const nextDuration: DurationCheck | null = json.duration ?? null;

        setHasConflict(nextHasConflict);
        setConflicts(nextConflicts);
        setCapacity(nextCapacity);
        setDuration(nextDuration);
        return {
          hasConflict: nextHasConflict,
          conflicts: nextConflicts,
          capacity: nextCapacity,
          duration: nextDuration,
        };
      } catch {
        setHasConflict(false);
        setConflicts([]);
        setCapacity(null);
        setDuration(null);
        return {
          hasConflict: false,
          conflicts: [] as ConflictItem[],
          capacity: null as CapacityCheck | null,
          duration: null as DurationCheck | null,
        };
      } finally {
        setIsChecking(false);
      }
    },
    []
  );

  const resetConflicts = useCallback(() => {
    setHasConflict(false);
    setConflicts([]);
    setCapacity(null);
    setDuration(null);
  }, []);

  return {
    isChecking,
    hasConflict,
    conflicts,
    capacity,
    duration,
    checkConflict,
    resetConflicts,
  };
}