import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteMataKuliahAction } from "@/actions/mata-kuliah";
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
import { listMataKuliah } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminMataKuliahPage() {
  const rows = await listMataKuliah();

  return (
    <MasterTable
      title="Data Induk Mata Kuliah"
      description="Kelola daftar mata kuliah, SKS, semester, dan sifat/prodi"
      createHref="/admin/mata-kuliah/baru"
      createLabel="Tambah Mata Kuliah"
      totalCount={rows.length}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Kode</TableHead>
            <TableHead>Nama Mata Kuliah</TableHead>
            <TableHead className="text-center">SKS</TableHead>
            <TableHead className="text-center">Semester</TableHead>
            <TableHead>Sifat / Prodi</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="py-8 text-center text-slate-500">
                Belum ada data mata kuliah.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((mk) => (
              <TableRow key={mk.id}>
                <TableCell className="font-mono font-bold text-slate-950">
                  {mk.kode}
                </TableCell>
                <TableCell className="font-semibold text-slate-900">
                  {mk.nama}
                </TableCell>
                <TableCell className="text-center">{mk.sks}</TableCell>
                <TableCell className="text-center font-semibold">
                  {mk.semester}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{mk.sifatProdi}</Badge>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/mata-kuliah/${mk.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={mk.id}
                      label={`${mk.kode} - ${mk.nama}`}
                      onDelete={deleteMataKuliahAction}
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
