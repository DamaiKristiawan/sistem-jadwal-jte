"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateRuanganInput } from "@/lib/validations/ruangan";
import {
  createRuangan,
  deleteRuangan,
  updateRuangan,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

function revalidateRuanganPaths() {
  invalidateMasterAndJadwalCache();
  revalidatePath("/admin/ruangan");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin/matrix");
  revalidatePath("/ruang-kosong");
  revalidatePath("/matrix");
}

export async function createRuanganAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateRuanganInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createRuangan(parsed.data);
    revalidateRuanganPaths();
    return { ok: true, message: "Ruangan berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateRuanganAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateRuanganInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateRuangan(id, parsed.data);
    revalidateRuanganPaths();
    return { ok: true, message: "Ruangan berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteRuanganAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteRuangan(id);
    revalidateRuanganPaths();
    return { ok: true, message: "Ruangan berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
