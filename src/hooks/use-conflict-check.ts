"use client";

import { useCallback, useState } from "react";
import type { ConflictCheckInput, ConflictItem } from "@/types";

export function useConflictCheck() {
  const [isChecking, setIsChecking] = useState(false);
  const [hasConflict, setHasConflict] = useState(false);
  const [conflicts, setConflicts] = useState<ConflictItem[]>([]);

  const checkConflict = useCallback(
    async (payload: Partial<ConflictCheckInput>) => {
      if (!payload.slotJamId) {
        setHasConflict(false);
        setConflicts([]);
        return { hasConflict: false, conflicts: [] as ConflictItem[] };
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
        setHasConflict(nextHasConflict);
        setConflicts(nextConflicts);
        return { hasConflict: nextHasConflict, conflicts: nextConflicts };
      } catch {
        setHasConflict(false);
        setConflicts([]);
        return { hasConflict: false, conflicts: [] as ConflictItem[] };
      } finally {
        setIsChecking(false);
      }
    },
    []
  );

  const resetConflicts = useCallback(() => {
    setHasConflict(false);
    setConflicts([]);
  }, []);

  return {
    isChecking,
    hasConflict,
    conflicts,
    checkConflict,
    resetConflicts,
  };
}
