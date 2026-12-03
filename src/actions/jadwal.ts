"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateJadwalInput } from "@/lib/validations/jadwal";
import {
  createJadwal,
  deleteJadwal,
  toggleLockJadwal,
  updateJadwal,
} from "@/services/jadwal-mutation-service";
import type { ActionResult } from "@/types";

function revalidateJadwalPaths() {
  invalidateJadwalCache();
  revalidatePath("/admin");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin/matrix");
  revalidatePath("/");
  revalidatePath("/jadwal");
  revalidatePath("/matrix");
  revalidatePath("/ruang-kosong");
}

export async function createJadwalAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateJadwalInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createJadwal(parsed.data);
    revalidateJadwalPaths();
    return { ok: true, message: "Jadwal berhasil disimpan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateJadwalAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateJadwalInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateJadwal(id, parsed.data);
    revalidateJadwalPaths();
    return { ok: true, message: "Jadwal berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function toggleLockJadwalAction(
  id: string,
  isLocked?: boolean
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const data = await toggleLockJadwal(id, isLocked);
    revalidateJadwalPaths();
    return {
      ok: true,
      message: data.isLocked ? "Jadwal berhasil dikunci" : "Kunci jadwal dibuka",
      data,
    };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteJadwalAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteJadwal(id);
    revalidateJadwalPaths();
    return { ok: true, message: "Jadwal berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
