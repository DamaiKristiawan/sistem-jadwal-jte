import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { verifySession } from "@/lib/dal";
import { getActiveTahunAkademik } from "@/services/schedule-query-service";

export const dynamic = "force-dynamic";

export default async function PublikLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [activeTA, session] = await Promise.all([
    getActiveTahunAkademik(),
    verifySession(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicNavbar
        activeSemesterName={activeTA?.nama ?? null}
        session={session}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>
      <PublicFooter activeSemesterName={activeTA?.nama ?? null} />
    </div>
  );
}
