import { redirect } from "next/navigation";
import { LoginForm } from "@/components/layout/login-form";
import { verifySession } from "@/lib/dal";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await verifySession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const callbackRaw = Array.isArray(params.callbackUrl)
    ? params.callbackUrl[0]
    : params.callbackUrl;

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50/70 px-4 py-10">
      <LoginForm
        callbackUrl={callbackRaw || "/admin"}
        showDemoInfo={process.env.NODE_ENV !== "production"}
      />
    </div>
  );
}
