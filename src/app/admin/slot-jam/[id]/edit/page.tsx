import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SlotJamForm } from "@/components/master/slot-jam-form";
import { buttonClasses } from "@/components/ui/button";
import { getSlotJamById } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminSlotJamEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const slot = await getSlotJamById(id);
  if (!slot) notFound();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Slot Jam
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            {slot.hari} ({slot.label})
          </p>
        </div>
        <Link href="/admin/slot-jam" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <SlotJamForm mode="edit" initialData={slot} />
    </div>
  );
}
