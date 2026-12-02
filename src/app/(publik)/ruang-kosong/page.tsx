import { Suspense } from "react";
import { FreeRoomFinder } from "@/components/ruang-kosong/free-room-finder";
import { FreeRoomList } from "@/components/ruang-kosong/free-room-list";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { parseFreeRoomQueryParams } from "@/lib/search-params";
import { findAvailableRooms } from "@/services/room-availability-service";
import { getActiveTahunAkademik } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

interface RuangKosongPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RuangKosongPage({
  searchParams,
}: RuangKosongPageProps) {
  const rawParams = await searchParams;
  const query = parseFreeRoomQueryParams(rawParams);
  const activeTA = await getActiveTahunAkademik();

  let result = null;
  let errorMsg: string | null = null;

  try {
    result = await findAvailableRooms(query);
  } catch (err) {
    errorMsg =
      err instanceof Error
        ? err.message
        : "Parameter jam tidak valid untuk pencarian ruangan kosong.";
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="dark">Pencari Ruang Kosong</Badge>
          {activeTA ? <Badge variant="info">{activeTA.nama}</Badge> : null}
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-blue-950">
          Cek Ruang Kosong JTE
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Temukan ruangan perkuliahan yang 100% tersedia pada hari dan rentang
          waktu tertentu untuk kuliah pengganti, seminar, atau rapat.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="h-32 rounded-2xl border border-slate-200/80 bg-white" />
        }
      >
        <FreeRoomFinder
          initialHari={query.hari ?? "Senin"}
          initialJamMulai={query.jamMulai}
          initialJamSelesai={query.jamSelesai}
          initialMinKapasitas={
            query.minKapasitas ? String(query.minKapasitas) : ""
          }
        />
      </Suspense>

      {errorMsg ? (
        <Alert variant="error" title="Parameter Pencarian Tidak Valid">
          {errorMsg}
        </Alert>
      ) : result ? (
        <FreeRoomList result={result} />
      ) : null}
    </div>
  );
}
