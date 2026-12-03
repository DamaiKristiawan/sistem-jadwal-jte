"use client";

import { useCallback, useState } from "react";
import type { CapacityCheck, ConflictCheckInput, ConflictItem } from "@/types";

export function useConflictCheck() {
  const [isChecking, setIsChecking] = useState(false);
  const [hasConflict, setHasConflict] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);
  const [capacity, setCapacity] = useState<CapacityCheck | null>(null);

  const checkConflict = useCallback(
    async (payload: Partial<ConflictCheckInput>) => {
      // Tanpa slot jam dan tanpa ruangan, tidak ada yang bisa dicek.
      if (!payload.slotJamId && !payload.ruanganId) {
        setHasConflict(false);
        setConflicts([]);
        setCapacity(null);
        return {
          hasConflict: false,
          conflicts: [] as ConflictItem[],
          capacity: null as CapacityCheck | null,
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

        setHasConflict(nextHasConflict);
        setConflicts(nextConflicts);
        setCapacity(nextCapacity);
        return {
          hasConflict: nextHasConflict,
          conflicts: nextConflicts,
          capacity: nextCapacity,
        };
      } catch {
        setHasConflict(false);
        setConflicts([]);
        setCapacity(null);
        return {
          hasConflict: false,
          conflicts: [] as ConflictItem[],
          capacity: null as CapacityCheck | null,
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
  }, []);

  return {
    isChecking,
    hasConflict,
    conflicts,
    capacity,
    checkConflict,
    resetConflicts,
  };
}