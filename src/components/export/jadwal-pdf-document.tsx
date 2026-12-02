import type { JadwalWithRelations } from "@/types";

export function JadwalPdfDocument({
  schedules,
  tahunAkademikNama,
}: {
  schedules: JadwalWithRelations[];
  tahunAkademikNama?: string | null;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-base font-bold text-slate-950">
          Jadwal Kuliah Jurusan Teknik Elektro (JTE)
        </h2>
        <p className="text-xs text-slate-600">
          Tahun Akademik: {tahunAkademikNama ?? "-"} &bull; Total:{" "}
          {schedules.length} jadwal
        </p>
      </div>
      <div className="space-y-1.5 text-xs text-slate-700">
        {schedules.map((item, idx) => (
          <div key={item.id} className="flex justify-between gap-2 border-b border-slate-100 py-1">
            <span>
              {idx + 1}. {item.slotJam.hari} ({item.slotJam.label}) —{" "}
              <strong>{item.mataKuliah.kode}</strong> {item.mataKuliah.nama} [
              {item.kelas.map((k) => k.kelas).join(", ")}]
            </span>
            <span className="font-medium text-slate-900">{item.ruangan.kode}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
