"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarCog,
  CalendarRange,
  Clock,
  DatabaseBackup,
  ExternalLink,
  Grid3X3,
  LayoutDashboard,
  Users,
  UserCog,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

interface AdminSidebarProps {
  activeSemesterName?: string | null;
  onNavigate?: () => void;
}

const MAIN_LINKS = [
  { href: "/admin", label: "Beranda", icon: LayoutDashboard, exact: true },
  { href: "/admin/jadwal", label: "Kelola Jadwal", icon: CalendarCog },
  { href: "/admin/matrix", label: "Matriks Ruangan", icon: Grid3X3 },
  { href: "/admin/laporan", label: "Laporan & Utilisasi", icon: BarChart3 },
];

const MASTER_LINKS = [
  { href: "/admin/ruangan", label: "Ruangan", icon: Building2 },
  { href: "/admin/dosen", label: "Dosen", icon: Users },
  { href: "/admin/mata-kuliah", label: "Mata Kuliah", icon: BookOpen },
  { href: "/admin/slot-jam", label: "Slot Jam", icon: Clock },
  { href: "/admin/tahun-akademik", label: "Tahun Akademik", icon: CalendarRange },
  { href: "/admin/pengguna", label: "Pengguna", icon: UserCog },
  { href: "/admin/backup", label: "Backup & Pemulihan", icon: DatabaseBackup },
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

  function renderLinks(
    links: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean }[]
  ) {
    return (
      <div className="space-y-1">
        {links.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] ${
                active
                  ? "bg-blue-700 font-semibold text-white shadow-xs"
                  : "text-blue-100/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <aside className="flex h-full w-64 flex-col border-r border-blue-900 bg-blue-900 text-white">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1">
          <BrandLogo size={32} />
        </span>
        <div className="leading-tight">
          <p className="text-sm font-extrabold tracking-tight">JADWAL JTE</p>
          <p className="text-[11px] font-medium text-blue-200/70">
            Teknik Elektro UNILA
          </p>
        </div>
      </div>

      {activeSemesterName ? (
        <div className="mx-3 mt-4 rounded-xl bg-white/5 px-3.5 py-3 ring-1 ring-white/10">
          <p className="text-[10px] font-bold tracking-wider text-blue-300 uppercase">
            Semester Aktif
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-white">
            {activeSemesterName}
          </p>
        </div>
      ) : null}

      <nav className="sidebar-scroll flex-1 space-y-6 overflow-y-auto px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-blue-300/60 uppercase">
            Penjadwalan
          </p>
          {renderLinks(MAIN_LINKS)}
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-bold tracking-wider text-blue-300/60 uppercase">
            Data Induk
          </p>
          {renderLinks(MASTER_LINKS)}
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-between rounded-xl bg-white/5 px-3.5 py-2.5 text-xs font-semibold text-blue-100 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>Portal Jadwal Publik</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}