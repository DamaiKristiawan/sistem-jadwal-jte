"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import {
  createPenggunaAction,
  updatePenggunaAction,
} from "@/actions/pengguna";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface PenggunaFormProps {
  mode: "create" | "edit";
  initialData?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

export function PenggunaForm({ mode, initialData }: PenggunaFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(initialData?.name ?? "");
  const [email, setEmail] = React.useState(initialData?.email ?? "");
  const [password, setPassword] = React.useState("");
  const [role, setRole] = React.useState(initialData?.role ?? "ADMIN");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setFieldErrors({});

    const payload = {
      name,
      email,
      password: password || undefined,
      role,
    };

    try {
      const res =
        mode === "edit" && initialData
          ? await updatePenggunaAction(initialData.id, payload)
          : await createPenggunaAction(payload);

      if (!res.ok) {
        setError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/pengguna");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
    >
      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Nama Lengkap"
          required
          placeholder="Contoh: Admin Akademik JTE"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name?.[0]}
        />
        <Input
          label="Email"
          type="email"
          required
          placeholder="nama@jte.ac.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />
        <Input
          label={mode === "edit" ? "Kata Sandi Baru (Opsional)" : "Kata Sandi"}
          type="password"
          required={mode === "create"}
          placeholder={
            mode === "edit"
              ? "Kosongkan jika tidak ingin mengubah"
              : "Minimal 6 karakter"
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
        />
        <Select
          label="Peran Akun (Hak Akses Setara)"
          required
          value={role}
          onChange={(e) => setRole(e.target.value)}
          options={[
            { value: "ADMIN", label: "Administrator (ADMIN)" },
            { value: "KAJUR", label: "Ketua Jurusan (KAJUR)" },
          ]}
          error={fieldErrors.role?.[0]}
        />
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Link href="/admin/pengguna" className={buttonClasses("outline", "md")}>
          Batal
        </Link>
        <Button type="submit" loading={loading}>
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Pengguna"}
        </Button>
      </div>
    </form>
  );
}
