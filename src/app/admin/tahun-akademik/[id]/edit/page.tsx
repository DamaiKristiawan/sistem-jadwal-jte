import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { TahunAkademikForm } from "@/components/master/tahun-akademik-form";
import { buttonClasses } from "@/components/ui/button";
import { getTahunAkademikById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminTahunAkademikEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ta = await getTahunAkademikById(id);
  if (!ta) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Tahun Akademik
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">{ta.nama}</p>
        </div>
        <Link
          href="/admin/tahun-akademik"
          className={buttonClasses("outline", "sm")}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <TahunAkademikForm mode="edit" initialData={ta} />
    </div>
  );
}
