import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PenggunaForm } from "@/components/master/pengguna-form";
import { buttonClasses } from "@/components/ui/button";
import { getPenggunaById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminPenggunaEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getPenggunaById(id);
  if (!user) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Data Pengguna
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            {user.name} ({user.email})
          </p>
        </div>
        <Link href="/admin/pengguna" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <PenggunaForm mode="edit" initialData={user} />
    </div>
  );
}
