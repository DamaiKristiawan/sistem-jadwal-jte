"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { showToast } from "@/components/ui/toast";

interface DeleteButtonProps {
  id: string;
  label: string;
  onDelete: (id: string) => Promise<{ ok: boolean; message: string }>;
  disabled?: boolean;
  disabledReason?: string;
}

export function DeleteButton({
  id,
  label,
  onDelete,
  disabled = false,
  disabledReason,
}: DeleteButtonProps) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    try {
      const res = await onDelete(id);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      showToast(res.message || `Data ${label} berhasil dihapus`, "success");
      setOpen(false);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={disabled}
        title={disabled ? disabledReason : `Hapus ${label}`}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Hapus
      </Button>

      <Modal
        open={open}
        onClose={() => !loading && setOpen(false)}
        title="Konfirmasi Penghapusan"
        description="Tindakan ini tidak dapat dibatalkan."
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={loading}
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={loading}
              onClick={handleConfirm}
            >
              Ya, Hapus
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p>
            Apakah Anda yakin ingin menghapus data{" "}
            <strong className="text-blue-950">{label}</strong>? Tindakan ini
            tidak dapat dibatalkan.
          </p>
          {error ? <Alert variant="error">{error}</Alert> : null}
        </div>
      </Modal>
    </>
  );
}
