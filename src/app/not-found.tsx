import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50/70 p-6 text-center">
      <p className="text-4xl font-bold text-blue-900">404</p>
      <h2 className="text-xl font-bold text-blue-950">
        Halaman Tidak Ditemukan
      </h2>
      <p className="max-w-md text-sm text-slate-600">
        Maaf, halaman yang Anda cari tidak tersedia atau alamat tujuan telah
        berubah.
      </p>
      <Link href="/" className={buttonClasses("primary", "md", "mt-2")}>
        Kembali ke Beranda
      </Link>
    </div>
  );
}
