import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SlotJamForm } from "@/components/master/slot-jam-form";
import { buttonClasses } from "@/components/ui/button";

export default function AdminSlotJamBaruPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-950">
            Tambah Slot Jam Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Tambahkan kombinasi hari dan jam kuliah baru.
          </p>
        </div>
        <Link href="/admin/slot-jam" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>
      <SlotJamForm mode="create" />
    </div>
  );
}
