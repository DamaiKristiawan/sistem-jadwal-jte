import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RuanganForm } from "@/components/master/ruangan-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminRuanganBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Ruangan Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambahkan ruang kuliah teori atau laboratorium ke sistem.
          </p>
        </div>
        <Link href="/admin/ruangan" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <RuanganForm mode="create" />
    </div>
  );
}
