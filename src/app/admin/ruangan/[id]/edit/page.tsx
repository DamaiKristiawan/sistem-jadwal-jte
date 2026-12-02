import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RuanganForm } from "@/components/master/ruangan-form";
import { buttonClasses } from "@/components/ui/button";
import { getRuanganById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminRuanganEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ruangan = await getRuanganById(id);
  if (!ruangan) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Ruangan: {ruangan.kode}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">{ruangan.nama}</p>
        </div>
        <Link href="/admin/ruangan" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <RuanganForm mode="edit" initialData={ruangan} />
    </div>
  );
}
