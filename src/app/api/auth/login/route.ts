import { NextResponse } from "next/server";
import { authenticateUser } from "@/actions/auth";
import { safeParseJsonBody } from "@/lib/api-helpers";
import { createSession } from "@/lib/session";
import { validateLoginInput } from "@/lib/validations/auth";

export async function POST(request: Request) {
  const body = await safeParseJsonBody(request);
  if (!body) {
    return NextResponse.json(
      { ok: false, message: "Body JSON tidak valid" },
      { status: 400 }
    );
  }

  const parsed = validateLoginInput(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.message, errors: parsed.errors },
      { status: 400 }
    );
  }

  const user = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return NextResponse.json(
      { ok: false, message: "Email atau password salah." },
      { status: 401 }
    );
  }

  await createSession({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return NextResponse.json({
    ok: true,
    message: "Login berhasil",
    data: user,
  });
}
