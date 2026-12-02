"use client";

import * as React from "react";
import { LogOut, Menu, X } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SessionPayload } from "@/types";

interface AdminTopbarProps {
  session: SessionPayload;
  activeSemesterName?: string | null;
}

export function AdminTopbar({ session, activeSemesterName }: AdminTopbarProps) {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const roleLabel =
    session.role === "KAJUR" ? "Ketua Jurusan" : "Administrator";

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-800 lg:hidden"
            aria-label="Buka menu"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div>
            <p className="text-sm font-bold text-blue-950">
              Sistem Jadwal Kelas JTE
            </p>
            <p className="text-xs text-slate-500">
              Hak akses penuh {roleLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-slate-900">{session.name}</p>
            <p className="text-[11px] text-slate-500">{session.email}</p>
          </div>
          <Badge variant="dark">{roleLabel}</Badge>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden sm:inline">Keluar</span>
            </Button>
          </form>
        </div>
      </header>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-blue-950/35 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full">
            <AdminSidebar
              activeSemesterName={activeSemesterName}
              onNavigate={() => setDrawerOpen(false)}
            />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="m-3 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-blue-950 shadow-md"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
