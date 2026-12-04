"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Lock, Unlock } from "lucide-react";
import { toggleLockJadwalAction } from "@/actions/jadwal";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/toast";

interface LockToggleProps {
  jadwalId: string;
  isLocked: boolean;
}

export function LockToggle({ jadwalId, isLocked }: LockToggleProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  function handleToggle() {
    startTransition(async () => {
      const res = await toggleLockJadwalAction(jadwalId, !isLocked);
      if (!res.ok) {
        showToast(res.message, "error");
        return;
      }
      showToast(res.message, "success");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant={isLocked ? "secondary" : "outline"}
      size="sm"
      loading={isPending}
      onClick={handleToggle}
      title={isLocked ? "Buka kunci jadwal" : "Kunci jadwal"}
    >
      {isLocked ? (
        <>
          <Unlock className="h-3.5 w-3.5 text-amber-700" />
          Buka Kunci
        </>
      ) : (
        <>
          <Lock className="h-3.5 w-3.5" />
          Kunci
        </>
      )}
    </Button>
  );
}
