import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteDosenAction } from "@/actions/dosen";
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
import { listDosen } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminDosenPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [allRows, params] = await Promise.all([listDosen(), searchParams]);
  const qRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = qRaw?.trim().toLowerCase() ?? "";
  const rows = q
    ? allRows.filter(
        (d) =>
          d.nama.toLowerCase().includes(q) ||
          (d.nip ?? "").toLowerCase().includes(q) ||
          d.status.toLowerCase().includes(q)
      )
    : allRows;

  return (
    <MasterTable
      title="Data Induk Dosen"
      description="Kelola daftar dosen pengampu (PJ dan Pendamping)"
      createHref="/admin/dosen/baru"
      createLabel="Tambah Dosen"
      totalCount={rows.length}
      searchPlaceholder="Cari nama dosen atau NIP..."
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Nama Dosen</TableHead>
            <TableHead>NIP</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-8 text-center text-slate-500">
                Belum ada data dosen.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((d) => (
              <TableRow key={d.id}>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-950">
                      {d.nama}
                    </span>
                    {d.isLansia ? (
                      <Badge variant="warning">Prioritas Lansia</Badge>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="font-mono text-xs text-slate-600">
                  {d.nip ?? "-"}
                </TableCell>
                <TableCell>
                  <Badge variant={d.status === "AKTIF" ? "success" : "warning"}>
                    {d.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/dosen/${d.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={d.id}
                      label={d.nama}
                      onDelete={deleteDosenAction}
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
