import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { MataKuliahForm } from "@/components/master/mata-kuliah-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminMataKuliahBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Mata Kuliah Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambahkan mata kuliah ke kurikulum Jurusan Teknik Elektro.
          </p>
        </div>
        <Link
          href="/admin/mata-kuliah"
          className={buttonClasses("outline", "sm")}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <MataKuliahForm mode="create" />
    </div>
  );
}
