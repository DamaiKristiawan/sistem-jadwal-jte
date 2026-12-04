import { BackupManager } from "@/components/master/backup-manager";
import { Badge } from "@/components/ui/badge";
import { getDatabaseBackupSummary } from "@/services/backup-service";

export const dynamic = "force-dynamic";

export default async function AdminBackupPage() {
  const summary = await getDatabaseBackupSummary();

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="dark">Keandalan &amp; Pemulihan Data</Badge>
          <Badge variant="info">KNF-10</Badge>
        </div>
        <h1 className="mt-2.5 text-xl font-bold tracking-tight text-blue-950 md:text-2xl">
          Backup &amp; Pemulihan Data Sistem
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Unduh cadangan basis data secara berkala dan pulihkan data jadwal serta
          data induk Jurusan Teknik Elektro apabila terjadi kerusakan atau
          kehilangan data.
        </p>
      </section>

      <BackupManager summary={summary} />
    </div>
  );
}
