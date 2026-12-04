import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteSlotJamAction } from "@/actions/slot-jam";
import { DeleteButton } from "@/components/master/delete-button";
import { MasterTable } from "@/components/master/master-table";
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
import { formatDurationLabel, getSlotDurationMinutes } from "@/lib/time";
import { listSlotJam } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminSlotJamPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [allRows, params] = await Promise.all([listSlotJam(), searchParams]);
  const qRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = qRaw?.trim().toLowerCase() ?? "";
  const rows = q
    ? allRows.filter(
        (s) =>
          s.hari.toLowerCase().includes(q) ||
          s.label.toLowerCase().includes(q) ||
          s.jamMulai.includes(q) ||
          s.jamSelesai.includes(q)
      )
    : allRows;

  return (
    <MasterTable
      title="Data Induk Slot Jam"
      description="Kelola daftar hari dan rentang jam perkuliahan"
      createHref="/admin/slot-jam/baru"
      createLabel="Tambah Slot Jam"
      totalCount={rows.length}
      searchPlaceholder="Cari hari atau jam (mis. Senin, 07.30)..."
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Hari</TableHead>
            <TableHead>Label</TableHead>
            <TableHead>Jam Mulai</TableHead>
            <TableHead>Jam Selesai</TableHead>
            <TableHead>Durasi &amp; Kapasitas SKS</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                Belum ada data slot jam.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((slot) => (
              <TableRow key={slot.id}>
                <TableCell className="font-semibold text-slate-950">
                  {slot.hari}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="font-mono">
                    {slot.label}
                  </Badge>
                </TableCell>
                <TableCell className="font-mono text-xs">{slot.jamMulai}</TableCell>
                <TableCell className="font-mono text-xs">{slot.jamSelesai}</TableCell>
                <TableCell>
                  <Badge variant="info">
                    {formatDurationLabel(
                      getSlotDurationMinutes(slot.jamMulai, slot.jamSelesai)
                    )}
                  </Badge>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/slot-jam/${slot.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={slot.id}
                      label={`${slot.hari} (${slot.label})`}
                      onDelete={deleteSlotJamAction}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </MasterTable>
  );
}
