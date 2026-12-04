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

export default async function AdminRuanganPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [allRows, params] = await Promise.all([listRuangan(), searchParams]);
  const qRaw = Array.isArray(params.q) ? params.q[0] : params.q;
  const q = qRaw?.trim().toLowerCase() ?? "";
  const rows = q
    ? allRows.filter(
        (r) =>
          r.kode.toLowerCase().includes(q) ||
          r.nama.toLowerCase().includes(q) ||
          r.lokasi.toLowerCase().includes(q) ||
          r.jenis.toLowerCase().includes(q)
      )
    : allRows;

  return (
    <MasterTable
      title="Data Induk Ruangan"
      description="Kelola daftar ruangan perkuliahan dan laboratorium JTE"
      createHref="/admin/ruangan/baru"
      createLabel="Tambah Ruangan"
      totalCount={rows.length}
      searchPlaceholder="Cari kode, nama, atau lokasi ruang..."
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Kode</TableHead>
            <TableHead>Nama &amp; Lokasi</TableHead>
            <TableHead>Jenis</TableHead>
            <TableHead className="text-center">Kapasitas</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="py-8 text-center text-slate-500">
                Belum ada data ruangan.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((r) => (
              <TableRow key={r.id}>
                <TableCell className="font-mono font-bold text-blue-900">
                  {r.kode}
                </TableCell>
                <TableCell>
                  <p className="font-semibold text-slate-900">{r.nama}</p>
                  {r.lokasi ? (
                    <p className="text-xs text-slate-500">{r.lokasi}</p>
                  ) : null}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant={r.jenis === "Laboratorium" ? "warning" : "outline"}>
                      {r.jenis}
                    </Badge>
                    <Badge variant="outline">Lt. {r.lantai}</Badge>
                    {r.aksesLansia ? (
                      <Badge variant="success">Ramah Lansia</Badge>
                    ) : null}
                  </div>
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
