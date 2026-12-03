"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateMataKuliahInput } from "@/lib/validations/mata-kuliah";
import {
  createMataKuliah,
  deleteMataKuliah,
  updateMataKuliah,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

function revalidateMkPaths() {
  invalidateMasterAndJadwalCache();
  revalidatePath("/admin/mata-kuliah");
  revalidatePath("/admin/jadwal");
  revalidatePath("/jadwal");
}

export async function createMataKuliahAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateMataKuliahInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createMataKuliah(parsed.data);
    revalidateMkPaths();
    return { ok: true, message: "Mata kuliah berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateMataKuliahAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateMataKuliahInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateMataKuliah(id, parsed.data);
    revalidateMkPaths();
    return { ok: true, message: "Mata kuliah berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteMataKuliahAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteMataKuliah(id);
    revalidateMkPaths();
    return { ok: true, message: "Mata kuliah berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
