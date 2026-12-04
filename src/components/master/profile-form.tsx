"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Save, UserCheck } from "lucide-react";
import { updateProfileAction } from "@/actions/profil";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/ui/toast";

interface ProfileFormProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
}

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(user.name);
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    if (newPassword && newPassword !== confirmPassword) {
      setError("Konfirmasi kata sandi baru tidak cocok.");
      setFieldErrors({
        confirmPassword: ["Konfirmasi kata sandi harus sama dengan sandi baru"],
      });
      return;
    }

    setLoading(true);
    try {
      const res = await updateProfileAction({
        name,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast(res.message, "success");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-blue-700" />
            <h2 className="text-sm font-bold text-slate-900">
              Informasi Akun
            </h2>
          </div>
          <Badge variant="dark">
            {user.role === "KAJUR" ? "Ketua Jurusan" : "Administrator"}
          </Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Nama Lengkap"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={fieldErrors.name?.[0]}
          />
          <Input
            label="Email Akun"
            type="email"
            value={user.email}
            disabled
            hint="Email dikelola melalui menu Pengguna"
          />
        </div>
      </div>

      <div className="space-y-4 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-blue-700" />
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Ganti Kata Sandi (Opsional)
            </h2>
            <p className="text-xs text-slate-500">
              Kosongkan bagian ini jika tidak ingin mengubah kata sandi.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              label="Kata Sandi Saat Ini"
              type="password"
              autoComplete="current-password"
              placeholder="Wajib diisi jika mengganti kata sandi"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              error={fieldErrors.currentPassword?.[0]}
            />
          </div>
          <Input
            label="Kata Sandi Baru"
            type="password"
            autoComplete="new-password"
            placeholder="Minimal 6 karakter"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            error={fieldErrors.newPassword?.[0]}
          />
          <Input
            label="Konfirmasi Kata Sandi Baru"
            type="password"
            autoComplete="new-password"
            placeholder="Ulangi kata sandi baru"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={fieldErrors.confirmPassword?.[0]}
          />
        </div>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          Simpan Perubahan
        </Button>
      </div>
    </form>
  );
}
