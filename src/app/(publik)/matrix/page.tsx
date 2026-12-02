import { MatrixDayTabs } from "@/components/matrix/matrix-day-tabs";
import { MatrixGrid } from "@/components/matrix/matrix-grid";
import { Badge } from "@/components/ui/badge";
import { HARI_LIST } from "@/lib/constants";
import { getScheduleMatrix } from "@/services/matrix-service";
import { getActiveTahunAkademik } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

interface MatrixPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function MatrixPage({ searchParams }: MatrixPageProps) {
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
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Badge variant="dark">Matriks Ruangan &times; Jam</Badge>
            {activeTA ? <Badge variant="info">{activeTA.nama}</Badge> : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-blue-950">
            Matriks Penggunaan Ruangan JTE
          </h1>
          <p className="text-sm text-slate-600">
            Pantau slot jam yang terisi dan slot kosong pada seluruh ruang
            perkuliahan secara visual.
          </p>
        </div>

        <MatrixDayTabs activeHari={activeHari} />
      </section>

      <MatrixGrid matrix={matrix} />
    </div>
  );
}
