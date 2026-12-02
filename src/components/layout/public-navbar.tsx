"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  DoorOpen,
  Grid3X3,
  LogIn,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import type { SessionPayload } from "@/types";

interface PublicNavbarProps {
  activeSemesterName?: string | null;
  session?: SessionPayload | null;
}

const NAV_ITEMS = [
  { href: "/", label: "Jadwal Kuliah", match: ["/", "/jadwal"], icon: CalendarDays },
  { href: "/matrix", label: "Matriks Ruangan", match: ["/matrix"], icon: Grid3X3 },
  {
    href: "/ruang-kosong",
    label: "Cek Ruang Kosong",
    match: ["/ruang-kosong"],
    icon: DoorOpen,
  },
];

export function PublicNavbar({ activeSemesterName, session }: PublicNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const roleLabel = session?.role === "KAJUR" ? "Ketua Jurusan" : "Admin";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-xs backdrop-blur-sm">
      <div className="h-1 w-full bg-gradient-to-r from-blue-900 via-blue-700 to-blue-600" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold tracking-tight text-white shadow-xs transition-colors group-hover:bg-blue-800">
              JTE
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold text-blue-950">
                Jadwal Kuliah JTE
              </p>
              <p className="text-[11px] font-medium text-slate-500">
                Jurusan Teknik Elektro
              </p>
            </div>
          </Link>

          {activeSemesterName ? (
            <Badge
              variant="info"
              className="hidden rounded-full px-3 py-1 md:inline-flex"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {activeSemesterName}
            </Badge>
          ) : null}
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.match.includes(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                  active
                    ? "bg-blue-700 text-white shadow-xs"
                    : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-900"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {session ? (
            <Link
              href="/admin"
              className={buttonClasses("primary", "sm", "hidden sm:inline-flex")}
            >
              <ShieldCheck className="h-4 w-4" />
              Beranda ({roleLabel})
            </Link>
          ) : (
            <Link
              href="/login"
              className={buttonClasses("outline", "sm", "hidden sm:inline-flex")}
            >
              <LogIn className="h-4 w-4 text-blue-700" />
              Masuk Admin / Kajur
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-800 md:hidden"
            aria-label="Menu navigasi"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-slate-200/80 bg-white px-4 py-3 md:hidden">
          {activeSemesterName ? (
            <div className="mb-3">
              <Badge variant="info" className="rounded-full px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                {activeSemesterName}
              </Badge>
            </div>
          ) : null}
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.match.includes(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-700 text-white"
                      : "text-slate-700 hover:bg-blue-50/70 hover:text-blue-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-2">
              <Link
                href={session ? "/admin" : "/login"}
                onClick={() => setMobileOpen(false)}
                className={buttonClasses("primary", "md", "w-full")}
              >
                {session ? `Beranda (${roleLabel})` : "Masuk Admin / Kajur"}
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
