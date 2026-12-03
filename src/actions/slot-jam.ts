"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateSlotJamInput } from "@/lib/validations/slot-jam";
import {
  createSlotJam,
  deleteSlotJam,
  updateSlotJam,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

function revalidateSlotPaths() {
  invalidateMasterAndJadwalCache();
  revalidatePath("/admin/slot-jam");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin/matrix");
  revalidatePath("/matrix");
}

export async function createSlotJamAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateSlotJamInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createSlotJam(parsed.data);
    revalidateSlotPaths();
    return { ok: true, message: "Slot jam berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateSlotJamAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateSlotJamInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateSlotJam(id, parsed.data);
    revalidateSlotPaths();
    return { ok: true, message: "Slot jam berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteSlotJamAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteSlotJam(id);
    revalidateSlotPaths();
    return { ok: true, message: "Slot jam berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
