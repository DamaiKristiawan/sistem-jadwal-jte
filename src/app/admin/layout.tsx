import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopbar } from "@/components/layout/admin-topbar";
import { requireAdminPage } from "@/lib/dal";
import { getActiveTahunAkademik } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [session, activeTA] = await Promise.all([
    requireAdminPage(),
    getActiveTahunAkademik(),
  ]);

  return (
    <div className="flex min-h-screen bg-slate-50/70">
      <div className="hidden lg:block lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <AdminSidebar activeSemesterName={activeTA?.nama ?? null} />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          session={session}
          activeSemesterName={activeTA?.nama ?? null}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
