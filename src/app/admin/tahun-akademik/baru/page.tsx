import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TahunAkademikForm } from "@/components/master/tahun-akademik-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminTahunAkademikBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Tahun Akademik
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambahkan periode semester baru.
          </p>
        </div>
        <Link
          href="/admin/tahun-akademik"
          className={buttonClasses("outline", "sm")}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <TahunAkademikForm mode="create" />
    </div>
  );
}
