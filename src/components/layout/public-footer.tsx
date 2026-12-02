interface PublicFooterProps {
  activeSemesterName?: string | null;
}

export function PublicFooter({ activeSemesterName }: PublicFooterProps) {
  return (
    <footer className="mt-auto border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p className="font-semibold text-blue-950">
          Sistem Jadwal Kelas — Jurusan Teknik Elektro (JTE)
        </p>
        <p className="text-slate-600">
          {activeSemesterName
            ? `Tahun Akademik Aktif: ${activeSemesterName}`
            : "Portal Informasi Perkuliahan Terpadu"}
        </p>
      </div>
    </footer>
  );
}
