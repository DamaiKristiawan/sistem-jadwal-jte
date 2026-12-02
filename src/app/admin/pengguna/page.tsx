import Link from "next/link";
import { Pencil } from "lucide-react";
import { deletePenggunaAction } from "@/actions/pengguna";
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
import { requireAdminPage } from "@/lib/dal";
import { listPengguna } from "@/services/master-data-service";

export const dynamic = "force-dynamic";

export default async function AdminPenggunaPage() {
  const [rows, session] = await Promise.all([
    listPengguna(),
    requireAdminPage(),
  ]);

  return (
    <MasterTable
      title="Manajemen Pengguna (Admin & Kajur)"
      description="Akun Administrator dan Ketua Jurusan memiliki hak akses penuh yang setara"
      createHref="/admin/pengguna/baru"
      createLabel="Tambah Pengguna"
      totalCount={rows.length}
    >
      <Table>
        <TableHeader>
          <tr>
            <TableHead>Nama</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Peran</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {rows.map((u) => {
            const isSelf = u.id === session.userId;
            return (
              <TableRow key={u.id}>
                <TableCell className="font-semibold text-slate-950">
                  {u.name}{" "}
                  {isSelf ? (
                    <Badge variant="outline" className="ml-1.5">
                      Anda
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className="text-slate-600">{u.email}</TableCell>
                <TableCell>
                  <Badge variant={u.role === "KAJUR" ? "dark" : "info"}>
                    {u.role === "KAJUR" ? "Ketua Jurusan" : "Administrator"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link
                      href={`/admin/pengguna/${u.id}/edit`}
                      className={buttonClasses("outline", "sm")}
                    >
                      <Pencil className="h-3.5 w-3.5 text-blue-700" />
                      Ubah
                    </Link>
                    <DeleteButton
                      id={u.id}
                      label={`${u.name} (${u.email})`}
                      disabled={isSelf}
                      disabledReason="Tidak dapat menghapus akun yang sedang aktif."
                      onDelete={deletePenggunaAction}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </MasterTable>
  );
}
