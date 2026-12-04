import { ProfileForm } from "@/components/master/profile-form";
import { Badge } from "@/components/ui/badge";
import { requireAdminPage } from "@/lib/dal";

export const dynamic = "force-dynamic";

export default async function AdminProfilPage() {
  const session = await requireAdminPage();

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <Badge variant="dark">Pengaturan Akun</Badge>
        <h1 className="mt-2.5 text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          Profil Saya &amp; Keamanan Akun
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Perbarui nama tampilan dan kata sandi akun Anda secara aman.
        </p>
      </section>

      <ProfileForm
        user={{
          name: session.name,
          email: session.email,
          role: session.role,
        }}
      />
    </div>
  );
}
