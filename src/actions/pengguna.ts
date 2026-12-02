"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { requireAdminAction } from "@/lib/dal";
import {
  validateCreatePenggunaInput,
  validateUpdatePenggunaInput,
} from "@/lib/validations/pengguna";
import {
  createPengguna,
  deletePengguna,
  updatePengguna,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

export async function createPenggunaAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateCreatePenggunaInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createPengguna(parsed.data);
    revalidatePath("/admin/pengguna");
    return { ok: true, message: "Pengguna berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updatePenggunaAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateUpdatePenggunaInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updatePengguna(id, parsed.data);
    revalidatePath("/admin/pengguna");
    return { ok: true, message: "Pengguna berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deletePenggunaAction(id: string): Promise<ActionResult> {
  try {
    const session = await requireAdminAction();
    await deletePengguna(id, session.userId);
    revalidatePath("/admin/pengguna");
    return { ok: true, message: "Pengguna berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
