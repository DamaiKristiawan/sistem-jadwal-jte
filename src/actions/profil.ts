"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { requireAdminAction } from "@/lib/dal";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/session";
import { asTrimmedString } from "@/lib/validations/common";
import type { ActionResult, UserRole } from "@/types";

export async function updateProfileAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    const session = await requireAdminAction();
    const raw = normalizePayload(input);
    const name = asTrimmedString(raw.name);
    const currentPassword = asTrimmedString(raw.currentPassword);
    const newPassword = asTrimmedString(raw.newPassword);

    if (!name || name.length < 2) {
      return {
        ok: false,
        message: "Nama lengkap minimal 2 karakter.",
        errors: { name: ["Nama lengkap minimal 2 karakter"] },
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
    });
    if (!user) {
      return { ok: false, message: "Akun pengguna tidak ditemukan." };
    }

    let nextPasswordHash: string | undefined;
    if (newPassword) {
      if (newPassword.length < 6) {
        return {
          ok: false,
          message: "Kata sandi baru minimal 6 karakter.",
          errors: { newPassword: ["Kata sandi baru minimal 6 karakter"] },
        };
      }
      if (!currentPassword) {
        return {
          ok: false,
          message: "Masukkan kata sandi saat ini untuk mengganti kata sandi.",
          errors: { currentPassword: ["Kata sandi saat ini wajib diisi"] },
        };
      }
      const matched = await bcrypt.compare(currentPassword, user.password);
      if (!matched) {
        return {
          ok: false,
          message: "Kata sandi saat ini tidak sesuai.",
          errors: { currentPassword: ["Kata sandi saat ini salah"] },
        };
      }
      nextPasswordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name,
        ...(nextPasswordHash ? { password: nextPasswordHash } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    await createSession({
      userId: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role as UserRole,
    });

    revalidatePath("/admin", "layout");
    revalidatePath("/admin/pengguna");

    return {
      ok: true,
      message: nextPasswordHash
        ? "Profil dan kata sandi berhasil diperbarui."
        : "Profil berhasil diperbarui.",
      data: updated,
    };
  } catch (err) {
    return handleActionError(err);
  }
}
