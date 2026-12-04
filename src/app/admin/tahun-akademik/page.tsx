import Link from "next/link";
import { Pencil } from "lucide-react";
import { deleteTahunAkademikAction } from "@/actions/tahun-akademik";
import { CopySchedulesCard } from "@/components/master/copy-schedules-card";
import { DeleteButton } from "@/components/master/delete-button";
import { MasterTable } from "@/components/master/master-table";
import { ActivateTahunAkademikButton } from "@/components/master/tahun-akademik-form";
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
import { listTahunAkademik } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminTahunAkademikPage() {
  const rows = await listTahunAkademik();

  return (
    <MasterTable
      title="Tahun Akademik & Semester"
      description="Kelola periode semester dan tentukan semester yang aktif ditampilkan di portal publik"
      createHref="/admin/tahun-akademik/baru"
      createLabel="Tambah Tahun Akademik"
      totalCount={rows.length}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Nama Tahun Akademik / Semester</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="py-8 text-center text-slate-500">
                Belum ada data tahun akademik.
              </TableCell>
            </TableRow>
          ) : (
            rows.map((ta) => (
              <TableRow key={ta.id}>
                <TableCell className="font-semibold text-slate-950">
                  {ta.nama}
                </TableCell>
                <TableCell>
                  {ta.isActive ? (
                    <Badge variant="success">Aktif</Badge>
                  ) : (
                    <Badge variant="outline">Nonaktif</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    {!ta.isActive ? (
                      <ActivateTahunAkademikButton id={ta.id} />
                    ) : null}
                    <Link
                      href={`/admin/tahun-akademik/${ta.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={ta.id}
                      label={ta.nama}
                      disabled={ta.isActive}
                      disabledReason="Semester yang aktif tidak dapat dihapus."
                      onDelete={deleteTahunAkademikAction}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <CopySchedulesCard items={rows} />
    </MasterTable>
  );
}
