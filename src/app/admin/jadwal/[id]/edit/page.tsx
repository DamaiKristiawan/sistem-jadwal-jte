import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JadwalForm } from "@/components/jadwal/jadwal-form";
import { buttonClasses } from "@/components/ui/button";
import {
  getFilterOptions,
  getScheduleById,
} from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

export default async function AdminJadwalEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [jadwal, options] = await Promise.all([
    getScheduleById(id),
    getFilterOptions(),
  ]);

  if (!jadwal) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Ubah Jadwal: {jadwal.mataKuliah.kode} — {jadwal.mataKuliah.nama}
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Perbarui slot jam, ruangan, kelas paralel, atau tim dosen pengampu.
          </p>
        </div>
        <Link href="/admin/jadwal" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>

      <JadwalForm
        mode="edit"
        initialData={jadwal}
        tahunAkademikList={options.tahunAkademikList}
        mataKuliahList={options.mataKuliahList}
        ruanganList={options.ruanganList}
        slotJamList={options.slotJamList}
        dosenList={options.dosenList}
      />
    </div>
  );
}
