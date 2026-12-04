"use client";

import * as React from "react";
import Link from "next/link";
import { Lock, Pencil } from "lucide-react";
import { JadwalDetailModal } from "@/components/jadwal/jadwal-detail-modal";
import { LockToggle } from "@/components/jadwal/lock-toggle";
import { DeleteButton } from "@/components/master/delete-button";
import { buttonClasses } from "@/components/ui/button";
import type { JadwalWithRelations } from "@/types";

interface JadwalTableProps {
  schedules: JadwalWithRelations[];
  showAdminActions?: boolean;
  onDeleteAction?: (id: string) => Promise<{ ok: boolean; message: string }>;
}

const PRODI_STYLE: Record<string, string> = {
  ti: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  te: "bg-blue-50 text-blue-700 ring-blue-200",
  ttl: "bg-amber-50 text-amber-700 ring-amber-200",
  elkaken: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  telti: "bg-violet-50 text-violet-700 ring-violet-200",
};
const DEFAULT_PRODI_STYLE = "bg-slate-100 text-slate-700 ring-slate-200";

function prodiStyle(sifatProdi: string) {
  const key = sifatProdi.split("/")[1]?.trim().toLowerCase() ?? "";
  return PRODI_STYLE[key] ?? DEFAULT_PRODI_STYLE;
}

function groupByHari(rows: JadwalWithRelations[]) {
  const groups: { hari: string; items: JadwalWithRelations[] }[] = [];
  for (const row of rows) {
    const last = groups[groups.length - 1];
    if (last && last.hari === row.slotJam.hari) {
      last.items.push(row);
    } else {
      groups.push({ hari: row.slotJam.hari, items: [row] });
    }
  }
  return groups;
}

function getDosenList(item: JadwalWithRelations) {
  const list = [
    { role: "PJ", nama: item.pj.nama, isLansia: item.pj.isLansia },
  ];
  if (item.pd1)
    list.push({ role: "PD1", nama: item.pd1.nama, isLansia: item.pd1.isLansia });
  if (item.pd2)
    list.push({ role: "PD2", nama: item.pd2.nama, isLansia: item.pd2.isLansia });
  if (item.pd3)
    list.push({ role: "PD3", nama: item.pd3.nama, isLansia: item.pd3.isLansia });
  return list;
}

function DosenList({ item }: { item: JadwalWithRelations }) {
  return (
    <ul className="space-y-1">
      {getDosenList(item).map((d) => (
        <li key={d.role} className="flex flex-wrap items-baseline gap-1.5">
          <span
            className={`w-7 shrink-0 text-[10px] font-bold ${
              d.role === "PJ" ? "text-blue-700" : "text-slate-400"
            }`}
          >
            {d.role}
          </span>
          <span
            className={`text-xs ${
              d.role === "PJ" ? "font-semibold text-slate-900" : "text-slate-600"
            }`}
          >
            {d.nama}
          </span>
          {d.isLansia ? (
            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-bold text-amber-800">
              Lansia
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function KelasChips({ item }: { item: JadwalWithRelations }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {item.kelas.map((k) => (
        <span
          key={k.id}
          className="rounded-md bg-blue-900 px-2 py-0.5 text-[11px] font-semibold text-white"
        >
          Kelas {k.kelas}
        </span>
      ))}
    </div>
  );
}

function LockedBadge() {
  return (
    <span
      title="Jadwal dikunci"
      className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-amber-200"
    >
      <Lock className="h-3 w-3" />
      Terkunci
    </span>
  );
}

function AdminActions({
  item,
  onDeleteAction,
}: {
  item: JadwalWithRelations;
  onDeleteAction?: (id: string) => Promise<{ ok: boolean; message: string }>;
}) {
  return (
    <div
      className="flex flex-wrap items-center justify-end gap-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      <LockToggle jadwalId={item.id} isLocked={item.isLocked} />
      <Link
        href={`/admin/jadwal/${item.id}/edit`}
        className={buttonClasses("outline", "sm")}
        title="Ubah jadwal"
      >
        <Pencil className="h-3.5 w-3.5 text-blue-700" />
        Ubah
      </Link>
      {onDeleteAction ? (
        <DeleteButton
          id={item.id}
          label={`${item.mataKuliah.kode} (${item.slotJam.hari}, ${item.slotJam.label})`}
          disabled={item.isLocked}
          disabledReason="Buka kunci jadwal terlebih dahulu sebelum menghapus."
          onDelete={onDeleteAction}
        />
      ) : null}
    </div>
  );
}

export function JadwalTable({
  schedules,
  showAdminActions = false,
  onDeleteAction,
}: JadwalTableProps) {
  const [selectedJadwal, setSelectedJadwal] =
    React.useState<JadwalWithRelations | null>(null);

  if (schedules.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-12 text-center shadow-sm">
        <p className="text-sm font-semibold text-blue-950">
          Jadwal tidak ditemukan
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Silakan ubah atau atur ulang filter pencarian untuk melihat seluruh
          jadwal aktif.
        </p>
      </div>
    );
  }

  const groups = groupByHari(schedules);
  const colCount = showAdminActions ? 9 : 8;

  return (
    <>
      {/* Tampilan tabel (layar sedang ke atas) */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-blue-900 text-[11px] font-semibold tracking-wider text-white uppercase">
            <tr>
              <th className="px-4 py-3 whitespace-nowrap">Jam</th>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Mata Kuliah &amp; Kelas</th>
              <th className="px-4 py-3 text-center">SKS</th>
              <th className="px-4 py-3">Dosen</th>
              <th className="px-4 py-3">Ruang</th>
              <th className="px-4 py-3 text-center">SMT</th>
              <th className="px-4 py-3">W/P</th>
              {showAdminActions ? (
                <th className="px-4 py-3 text-right">Aksi</th>
              ) : null}
            </tr>
          </thead>

          {groups.map((group) => (
            <tbody key={group.hari}>
              <tr>
                <td
                  colSpan={colCount}
                  className="border-t border-blue-100 bg-blue-50 px-4 py-2 text-xs font-bold tracking-wide text-blue-900 uppercase"
                >
                  {group.hari}
                  <span className="ml-2 font-medium tracking-normal text-blue-700/80 normal-case">
                    {group.items.length} jadwal
                  </span>
                </td>
              </tr>
              {group.items.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setSelectedJadwal(item)}
                  title="Klik untuk melihat detail jadwal"
                  className="cursor-pointer border-t border-slate-100 align-top transition-colors hover:bg-blue-50/60"
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold whitespace-nowrap text-blue-900">
                    {item.slotJam.label}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap text-blue-900">
                    {item.mataKuliah.kode}
                  </td>
                  <td className="min-w-[220px] px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-900">
                        {item.mataKuliah.nama}
                      </span>
                      {item.isLocked ? <LockedBadge /> : null}
                    </div>
                    <KelasChips item={item} />
                    {item.keterangan ? (
                      <p className="mt-1 text-[11px] text-slate-500">
                        {item.keterangan}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-slate-700">
                      {item.mataKuliah.sks} SKS
                    </span>
                  </td>
                  <td className="min-w-[200px] px-4 py-3">
                    <DosenList item={item} />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-900">
                      {item.ruangan.kode}
                    </span>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {item.ruangan.nama} &bull; Lt. {item.ruangan.lantai}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-800 ring-1 ring-blue-200">
                      {item.mataKuliah.semester}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${prodiStyle(
                        item.mataKuliah.sifatProdi
                      )}`}
                    >
                      {item.mataKuliah.sifatProdi}
                    </span>
                  </td>
                  {showAdminActions ? (
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <AdminActions item={item} onDeleteAction={onDeleteAction} />
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>

      {/* Tampilan kartu (HP) */}
      <div className="space-y-5 md:hidden">
        {groups.map((group) => (
          <section key={group.hari} className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold tracking-wide text-blue-900 uppercase">
              {group.hari}
              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold tracking-normal text-blue-700 normal-case">
                {group.items.length} jadwal
              </span>
            </h3>

            {group.items.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedJadwal(item)}
                className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all hover:border-blue-300 hover:shadow-md active:scale-[0.99]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-semibold text-blue-900">
                      {item.slotJam.label}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {item.mataKuliah.kode}
                    </p>
                  </div>
                  <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-900">
                    {item.ruangan.kode}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <h4 className="font-semibold text-slate-900">
                    {item.mataKuliah.nama}
                  </h4>
                  {item.isLocked ? <LockedBadge /> : null}
                </div>
                <KelasChips item={item} />
                {item.keterangan ? (
                  <p className="mt-1 text-[11px] text-slate-500">
                    {item.keterangan}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    {item.mataKuliah.sks} SKS
                  </span>
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
                    Semester {item.mataKuliah.semester}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${prodiStyle(
                      item.mataKuliah.sifatProdi
                    )}`}
                  >
                    {item.mataKuliah.sifatProdi}
                  </span>
                </div>

                <div className="mt-3 border-t border-slate-100 pt-3">
                  <DosenList item={item} />
                  <p className="mt-2 text-[11px] text-slate-500">
                    Ruang: {item.ruangan.nama} &bull; Lt. {item.ruangan.lantai}
                  </p>
                </div>

                {showAdminActions ? (
                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <AdminActions item={item} onDeleteAction={onDeleteAction} />
                  </div>
                ) : null}
              </article>
            ))}
          </section>
        ))}
      </div>

      <JadwalDetailModal
        jadwal={selectedJadwal}
        onClose={() => setSelectedJadwal(null)}
        showAdminEdit={showAdminActions}
      />
    </>
  );
}