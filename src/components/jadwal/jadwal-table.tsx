import Link from "next/link";
import { Lock, Pencil } from "lucide-react";
import { LockToggle } from "@/components/jadwal/lock-toggle";
import { DeleteButton } from "@/components/master/delete-button";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { JadwalWithRelations } from "@/types";

interface JadwalTableProps {
  schedules: JadwalWithRelations[];
  showAdminActions?: boolean;
  onDeleteAction?: (id: string) => Promise<{ ok: boolean; message: string }>;
}

export function JadwalTable({
  schedules,
  showAdminActions = false,
  onDeleteAction,
}: JadwalTableProps) {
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

  return (
    <Table>
      <TableHeader>
        <tr>
          <TableHead>Hari</TableHead>
          <TableHead>Jam</TableHead>
          <TableHead>Kode</TableHead>
          <TableHead>Mata Kuliah &amp; Kelas</TableHead>
          <TableHead className="text-center">SKS</TableHead>
          <TableHead>PJ</TableHead>
          <TableHead>PD1</TableHead>
          <TableHead>PD2</TableHead>
          <TableHead>PD3</TableHead>
          <TableHead>Ruang</TableHead>
          <TableHead className="text-center">SMT</TableHead>
          <TableHead>W/P</TableHead>
          {showAdminActions ? (
            <TableHead className="text-right">Aksi</TableHead>
          ) : null}
        </tr>
      </TableHeader>
      <TableBody>
        {schedules.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-semibold text-blue-950 whitespace-nowrap">
              {item.slotJam.hari}
            </TableCell>
            <TableCell className="font-mono text-xs font-medium text-blue-800 whitespace-nowrap">
              {item.slotJam.label}
            </TableCell>
            <TableCell className="font-mono text-xs font-bold text-blue-900 whitespace-nowrap">
              {item.mataKuliah.kode}
            </TableCell>
            <TableCell className="min-w-[220px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-slate-900">
                  {item.mataKuliah.nama}
                </span>
                {item.isLocked ? (
                  <Badge variant="warning" title="Jadwal dikunci">
                    <Lock className="h-3 w-3" />
                    Terkunci
                  </Badge>
                ) : null}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {item.kelas.map((k) => (
                  <Badge key={k.id} variant="dark">
                    Kelas {k.kelas}
                  </Badge>
                ))}
              </div>
              {item.keterangan ? (
                <p className="mt-1 text-[11px] text-slate-500">
                  {item.keterangan}
                </p>
              ) : null}
            </TableCell>
            <TableCell className="text-center">
              <Badge variant="outline" className="font-semibold">
                {item.mataKuliah.sks} SKS
              </Badge>
            </TableCell>
            <TableCell className="min-w-[140px] text-xs font-semibold text-slate-900">
              {item.pj.nama}
            </TableCell>
            <TableCell className="min-w-[130px] text-xs text-slate-600">
              {item.pd1?.nama ?? <span className="text-slate-300">-</span>}
            </TableCell>
            <TableCell className="min-w-[130px] text-xs text-slate-600">
              {item.pd2?.nama ?? <span className="text-slate-300">-</span>}
            </TableCell>
            <TableCell className="min-w-[130px] text-xs text-slate-600">
              {item.pd3?.nama ?? <span className="text-slate-300">-</span>}
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <div className="font-bold text-blue-900">{item.ruangan.kode}</div>
              <div className="text-[11px] text-slate-500">
                {item.ruangan.nama}
              </div>
            </TableCell>
            <TableCell className="text-center">
              <Badge variant="info" className="font-semibold">
                {item.mataKuliah.semester}
              </Badge>
            </TableCell>
            <TableCell className="whitespace-nowrap">
              <Badge variant="default">{item.mataKuliah.sifatProdi}</Badge>
            </TableCell>
            {showAdminActions ? (
              <TableCell className="text-right whitespace-nowrap">
                <div className="flex items-center justify-end gap-1.5">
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
              </TableCell>
            ) : null}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
