import Link from "next/link";

interface PublicFooterProps {
  activeSemesterName?: string | null;
}

const FOOTER_LINKS = [
  { href: "/jadwal", label: "Jadwal Kuliah" },
  { href: "/matrix", label: "Matriks Ruangan" },
  { href: "/ruang-kosong", label: "Cek Ruang Kosong" },
  { href: "/login", label: "Masuk Admin / Kajur" },
];

export function PublicFooter({ activeSemesterName }: PublicFooterProps) {
  return (
    <footer className="mt-auto border-t border-blue-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-2">
          <p className="text-sm font-extrabold tracking-tight text-blue-950">
            Jurusan Teknik Elektro &mdash; Universitas Lampung
          </p>
          <p className="text-xs leading-relaxed text-slate-500">
            Sistem Informasi Jadwal Perkuliahan Fakultas Teknik Universitas
            Lampung untuk mahasiswa, dosen, dan pengelola akademik jurusan.
          </p>
          <p className="text-[11px] text-slate-400">
            Gedung H, Jl. Prof. Dr. Ir. Sumantri Brojonegoro No. 1, Bandar Lampung
          </p>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Menu
          </p>
          <ul className="space-y-1.5">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-slate-600 transition-colors hover:text-blue-800"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
            Informasi Akademik
          </p>
          <p className="text-sm text-slate-600">
            {activeSemesterName
              ? `Tahun Akademik Aktif: ${activeSemesterName}`
              : "Portal Informasi Perkuliahan Terpadu"}
          </p>
        </div>
      </div>

      <div className="border-t border-slate-100">
        <p className="mx-auto max-w-7xl px-4 py-4 text-[11px] text-slate-400 sm:px-6 lg:px-8">
          &copy; {new Date().getFullYear()} Jurusan Teknik Elektro, Fakultas
          Teknik Universitas Lampung. Seluruh hak dilindungi.
        </p>
      </div>
    </footer>
  );
}