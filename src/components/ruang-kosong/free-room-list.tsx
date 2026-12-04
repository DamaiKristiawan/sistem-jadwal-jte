import { Building2, CheckCircle2, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RoomAvailabilityResult } from "@/services/room-availability-service";

interface FreeRoomListProps {
  result: RoomAvailabilityResult;
}

export function FreeRoomList({ result }: FreeRoomListProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 text-sm shadow-sm">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span className="text-slate-700">
            Ditemukan{" "}
            <strong className="text-blue-950">
              {result.totalAvailable} dari {result.totalRooms}
            </strong>{" "}
            ruang kosong pada{" "}
            <strong className="text-blue-950">
              {result.hari}, {result.jamMulai} - {result.jamSelesai}
            </strong>
          </span>
        </div>
        <Badge variant={result.totalAvailable > 0 ? "success" : "danger"}>
          {result.totalAvailable} Ruang Kosong
        </Badge>
      </div>

      {result.availableRooms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-blue-200 bg-white p-10 text-center shadow-sm">
          <p className="text-sm font-semibold text-blue-950">
            Belum ada ruang kosong yang tersedia pada rentang waktu ini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Silakan pilih jam atau hari lain untuk menemukan ruangan yang
            tersedia.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.availableRooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-blue-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-blue-950">
                      {room.kode}
                    </h3>
                    <p className="text-xs text-slate-600">{room.nama}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700">
                        {room.jenis}
                      </span>
                      <span className="rounded bg-blue-50 px-1.5 py-0.5 font-semibold text-blue-800">
                        Lt. {room.lantai}
                      </span>
                      {room.aksesLansia ? (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                          Ramah Lansia
                        </span>
                      ) : null}
                      {room.lokasi ? (
                        <span className="inline-flex items-center gap-0.5">
                          <MapPin className="h-3 w-3 text-slate-400" />
                          {room.lokasi}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
                <Badge variant="success">Tersedia</Badge>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Users className="h-3.5 w-3.5 text-blue-600/70" />
                  Kapasitas{" "}
                  <strong className="text-blue-950">{room.kapasitas}</strong>{" "}
                  kursi
                </span>
                <span className="font-medium text-emerald-700">
                  100% Tersedia
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {result.occupiedRooms.length > 0 ? (
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Ruangan Sedang Terpakai ({result.occupiedRooms.length})
          </h3>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {result.occupiedRooms.map((occ) => (
              <div
                key={occ.ruangan.id}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-blue-950">
                    {occ.ruangan.kode} — {occ.ruangan.nama}
                  </p>
                  <Badge variant="danger">Terpakai</Badge>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {occ.schedules.map((s) => (
                    <div
                      key={s.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <p className="font-semibold text-slate-900">
                        {s.mataKuliah}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        Jam {s.slotJam} &bull; Kelas {s.kelas.join(", ")} &bull;{" "}
                        {s.pj}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
