import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MataKuliahForm } from "@/components/master/mata-kuliah-form";
import { buttonClasses } from "@/components/ui/button";
import { getMataKuliahById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminMataKuliahEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const mk = await getMataKuliahById(id);
  if (!mk) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Mata Kuliah: {mk.kode}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">{mk.nama}</p>
        </div>
        <Link
          href="/admin/mata-kuliah"
          className={buttonClasses("outline", "sm")}
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <MataKuliahForm mode="edit" initialData={mk} />
    </div>
  );
}
