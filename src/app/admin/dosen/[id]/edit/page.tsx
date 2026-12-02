import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { DosenForm } from "@/components/master/dosen-form";
import { buttonClasses } from "@/components/ui/button";
import { getDosenById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminDosenEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dosen = await getDosenById(id);
  if (!dosen) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Data Dosen
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">{dosen.nama}</p>
        </div>
        <Link href="/admin/dosen" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <DosenForm mode="edit" initialData={dosen} />
    </div>
  );
}
