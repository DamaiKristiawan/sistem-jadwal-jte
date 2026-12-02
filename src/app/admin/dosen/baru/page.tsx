import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { DosenForm } from "@/components/master/dosen-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminDosenBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Dosen Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Daftarkan dosen pengajar baru ke dalam sistem.
          </p>
        </div>
        <Link href="/admin/dosen" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <DosenForm mode="create" />
    </div>
  );
}
