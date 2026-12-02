import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PenggunaForm } from "@/components/master/pengguna-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminPenggunaBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Pengguna Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambahkan akun Admin atau Ketua Jurusan (Kajur).
          </p>
        </div>
        <Link href="/admin/pengguna" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <PenggunaForm mode="create" />
    </div>
  );
}
