import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { JadwalForm } from "@/components/jadwal/jadwal-form";
import { buttonClasses } from "@/components/ui/button";
import { getFilterOptions } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

interface AdminJadwalBaruPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminJadwalBaruPage({
  searchParams,
}: AdminJadwalBaruPageProps) {
  const [options, params] = await Promise.all([
    getFilterOptions(),
    searchParams,
  ]);

  const pick = (key: string) => {
    const val = params[key];
    return Array.isArray(val) ? val[0] : val;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-950">
            Tambah Jadwal Kuliah Baru
          </h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Sistem akan memeriksa bentrok ruangan, dosen, dan kelas secara
            langsung saat pilihan diubah.
          </p>
        </div>
        <Link href="/admin/jadwal" className={buttonClasses("outline", "sm")}>
          <ArrowLeft className="h-4 w-4" />
          Kembali
        </Link>
      </div>

      <JadwalForm
        mode="create"
        defaultValues={{
          hari: pick("hari"),
          slotJamId: pick("slotJamId"),
          ruanganId: pick("ruanganId"),
        }}
        tahunAkademikList={options.tahunAkademikList}
        mataKuliahList={options.mataKuliahList}
        ruanganList={options.ruanganList}
        slotJamList={options.slotJamList}
        dosenList={options.dosenList}
      />
    </div>
  );
}
