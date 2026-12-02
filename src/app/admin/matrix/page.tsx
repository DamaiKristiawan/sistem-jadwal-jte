import Link from "next/link";
import { Plus } from "lucide-react";
import { MatrixDayTabs } from "@/components/matrix/matrix-day-tabs";
import { MatrixGrid } from "@/components/matrix/matrix-grid";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { HARI_LIST } from "@/lib/constants";
import { getScheduleMatrix } from "@/services/matrix-service";
import { getActiveTahunAkademik } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

export default async function AdminMatrixPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const hariRaw = Array.isArray(params.hari) ? params.hari[0] : params.hari;
  const activeHari =
    hariRaw && (HARI_LIST as readonly string[]).includes(hariRaw)
      ? hariRaw
      : HARI_LIST[0];

  const [matrix, activeTA] = await Promise.all([
    getScheduleMatrix({ hari: activeHari }),
    getActiveTahunAkademik(),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-blue-950">
              Matriks Ruangan Pengelola
            </h1>
            {activeTA ? <Badge variant="info">{activeTA.nama}</Badge> : null}
          </div>
          <p className="mt-0.5 text-xs text-slate-600">
            Klik sel kosong untuk langsung membuat jadwal pada slot tersebut,
            atau klik jadwal terisi untuk mengubah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <MatrixDayTabs activeHari={activeHari} />
          <Link href="/admin/jadwal/baru" className={buttonClasses("primary", "sm")}>
            <Plus className="h-4 w-4" />
            Tambah Jadwal
          </Link>
        </div>
      </div>

      <MatrixGrid matrix={matrix} adminMode />
    </div>
  );
}
