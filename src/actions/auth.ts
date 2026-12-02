"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { normalizePayload } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/session";
import { validateLoginInput } from "@/lib/validations/auth";
import type { ActionResult, SafeUser, UserRole } from "@/types";

export async function authenticateUser(
  email: string,
  password: string
): Promise<SafeUser | null> {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  });
  if (!user) return null;

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as UserRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function loginAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult<SafeUser>> {
  const raw = normalizePayload(input);
  const parsed = validateLoginInput(raw);

  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.message,
      errors: parsed.errors,
    };
  }

  const user = await authenticateUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return {
      ok: false,
      message: "Email atau kata sandi salah.",
    };
  }

  await createSession({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  return {
    ok: true,
    message: "Berhasil masuk.",
    data: user,
  };
}

export async function logoutAction(): Promise<never> {
  await deleteSession();
  redirect("/login");
}
