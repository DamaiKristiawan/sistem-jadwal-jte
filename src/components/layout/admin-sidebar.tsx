"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Building2,
  CalendarCog,
  CalendarRange,
  Clock,
  ExternalLink,
  Grid3X3,
  LayoutDashboard,
  Users,
  UserCog,
} from "lucide-react";

interface AdminSidebarProps {
  activeSemesterName?: string | null;
  onNavigate?: () => void;
}

const MAIN_LINKS = [
  { href: "/admin", label: "Beranda", icon: LayoutDashboard, exact: true },
  { href: "/admin/jadwal", label: "Kelola Jadwal", icon: CalendarCog },
  { href: "/admin/matrix", label: "Matriks Ruangan", icon: Grid3X3 },
];

const MASTER_LINKS = [
  { href: "/admin/ruangan", label: "Ruangan", icon: Building2 },
  { href: "/admin/dosen", label: "Dosen", icon: Users },
  { href: "/admin/mata-kuliah", label: "Mata Kuliah", icon: BookOpen },
  { href: "/admin/slot-jam", label: "Slot Jam", icon: Clock },
  { href: "/admin/tahun-akademik", label: "Tahun Akademik", icon: CalendarRange },
  { href: "/admin/pengguna", label: "Pengguna", icon: UserCog },
];

export function AdminSidebar({
  activeSemesterName,
  onNavigate,
}: AdminSidebarProps) {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-200/80 bg-white">
      <div className="flex h-16 items-center gap-2.5 border-b border-slate-200/80 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold text-white shadow-xs">
          JTE
        </span>
        <div className="leading-tight">
          <p className="text-sm font-bold text-blue-950">Panel Pengelola JTE</p>
          <p className="text-[11px] font-medium text-slate-500">
            Manajemen Jadwal
          </p>
        </div>
      </div>

      {activeSemesterName ? (
        <div className="mx-3 mt-3 rounded-xl border border-blue-200 bg-blue-50/70 px-3.5 py-2.5">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
            Semester Aktif
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-blue-950">
            {activeSemesterName}
          </p>
        </div>
      ) : null}

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        <div>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Penjadwalan
          </p>
          <div className="space-y-1">
            {MAIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-blue-700 text-white shadow-xs"
                      : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Data Induk
          </p>
          <div className="space-y-1">
            {MASTER_LINKS.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-blue-700 text-white shadow-xs"
                      : "text-slate-600 hover:bg-blue-50/70 hover:text-blue-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <div className="border-t border-slate-200/80 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100/80"
        >
          <span>Portal Jadwal Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
