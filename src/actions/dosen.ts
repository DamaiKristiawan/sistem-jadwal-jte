"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateDosenInput } from "@/lib/validations/dosen";
import {
  createDosen,
  deleteDosen,
  updateDosen,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

function revalidateDosenPaths() {
  invalidateMasterAndJadwalCache();
  revalidatePath("/admin/dosen");
  revalidatePath("/admin/jadwal");
  revalidatePath("/jadwal");
}

export async function createDosenAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateDosenInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createDosen(parsed.data);
    revalidateDosenPaths();
    return { ok: true, message: "Dosen berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateDosenAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateDosenInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateDosen(id, parsed.data);
    revalidateDosenPaths();
    return { ok: true, message: "Dosen berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteDosenAction(id: string): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteDosen(id);
    revalidateDosenPaths();
    return { ok: true, message: "Dosen berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}
