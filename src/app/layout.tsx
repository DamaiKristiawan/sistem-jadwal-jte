import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistem Jadwal Kelas JTE",
  description: "Sistem Informasi Penjadwalan Kuliah Jurusan Teknik Elektro",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50/70 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}