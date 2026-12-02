import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteRuanganAction } from "@/actions/ruangan";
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
import { listRuangan } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminRuanganPage() {
  const rows = await listRuangan();

  return (
    <MasterTable
      title="Data Induk Ruangan"
      description="Kelola daftar ruangan perkuliahan dan laboratorium JTE"
      createHref="/admin/ruangan/baru"
      createLabel="Tambah Ruangan"
      totalCount={rows.length}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Kode</TableHead>
            <TableHead>Nama Ruangan</TableHead>
            <TableHead className="text-center">Kapasitas</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="py-8 text-center text-slate-500">
                Belum ada data ruangan.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono font-bold text-blue-900">
                  {r.kode}
                </TableCell>
                <TableCell className="font-semibold text-slate-900">
                  {r.nama}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="info">{r.kapasitas} kursi</Badge>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/ruangan/${r.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={r.id}
                      label={`${r.kode} - ${r.nama}`}
                      onDelete={deleteRuanganAction}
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
