"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginFormProps {
  callbackUrl?: string;
  showDemoInfo?: boolean;
}

export function LoginForm({
  callbackUrl = "/admin",
  showDemoInfo = false,
}: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await loginAction({ email, password });
      if (!res.ok) {
        setError(res.message);
        return;
      }
      router.push(callbackUrl.startsWith("/admin") ? callbackUrl : "/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  function fillAccount(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
  }

  return (
    <div className="w-full max-w-md space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600" />
        <div className="p-7">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold text-white shadow-xs">
              JTE
            </span>
            <div>
              <h1 className="text-lg font-bold text-blue-950">
                Masuk Admin / Ketua Jurusan
              </h1>
              <p className="text-xs text-slate-500">
                Sistem Jadwal Kelas Jurusan Teknik Elektro
              </p>
            </div>
          </div>

          {error ? (
            <div className="mb-4">
              <Alert variant="error">{error}</Alert>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="admin@jte.ac.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input
              label="Kata Sandi"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Button type="submit" loading={loading} className="w-full" size="lg">
              <LogIn className="h-4 w-4" />
              Masuk ke Beranda
            </Button>
          </form>

          {showDemoInfo ? (
            <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs">
              <p className="font-semibold text-blue-900">
                Akun Uji Coba (Mode Pengembangan):
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => fillAccount("admin@jte.ac.id", "admin123")}
                  className="cursor-pointer rounded-lg border border-blue-200 bg-white px-3 py-2 text-left transition-all hover:border-blue-600 hover:shadow-xs"
                >
                  <p className="font-bold text-blue-900">Administrator</p>
                  <p className="text-[11px] text-slate-600">admin@jte.ac.id</p>
                  <p className="text-[11px] text-slate-400">Sandi: admin123</p>
                </button>
                <button
                  type="button"
                  onClick={() => fillAccount("kajur@jte.ac.id", "kajur123")}
                  className="cursor-pointer rounded-lg border border-blue-200 bg-white px-3 py-2 text-left transition-all hover:border-blue-600 hover:shadow-xs"
                >
                  <p className="font-bold text-blue-900">Ketua Jurusan</p>
                  <p className="text-[11px] text-slate-600">kajur@jte.ac.id</p>
                  <p className="text-[11px] text-slate-400">Sandi: kajur123</p>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Portal Jadwal Publik
        </Link>
      </div>
    </div>
  );
}
