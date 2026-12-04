"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  DoorOpen,
  Grid3X3,
  LayoutDashboard,
  LogIn,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import type { SessionPayload } from "@/types";

interface PublicNavbarProps {
  activeSemesterName?: string | null;
  session?: SessionPayload | null;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda", icon: LayoutDashboard, exact: true },
  { href: "/jadwal", label: "Jadwal", icon: CalendarDays },
  { href: "/matrix", label: "Matriks Ruangan", icon: Grid3X3 },
  { href: "/ruang-kosong", label: "Cek Ruang Kosong", icon: DoorOpen },
];

function isActivePath(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function BrandLogo() {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold tracking-tight text-white shadow-sm">
        JTE
      </span>
    );
  }

  return (
    <Image
      src="/images/logo-jte.png"
      alt="Logo JTE"
      width={40}
      height={40}
      priority
      className="h-10 w-10 object-contain"
      onError={() => setFailed(true)}
    />
  );
}

export function PublicNavbar({ activeSemesterName, session }: PublicNavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const roleLabel = session?.role === "KAJUR" ? "Ketua Jurusan" : "Admin";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-slate-900">
              JADWAL JTE UNILA
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Teknik Elektro &bull; Universitas Lampung
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full bg-slate-100/80 p-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.97] ${
                  active
                    ? "bg-blue-900 text-white shadow-sm"
                    : "text-slate-600 hover:bg-white hover:text-blue-900 hover:shadow-xs"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {activeSemesterName ? (
            <span className="hidden items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800 ring-1 ring-blue-200 xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              {activeSemesterName}
            </span>
          ) : null}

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
              Masuk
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
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800 ring-1 ring-blue-200">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                {activeSemesterName}
              </span>
            </div>
          ) : null}
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isActivePath(pathname, item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-blue-900 text-white"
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