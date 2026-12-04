"use server";

import { revalidatePath } from "next/cache";
import { handleActionError, normalizePayload } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminAction } from "@/lib/dal";
import { validateTahunAkademikInput } from "@/lib/validations/tahun-akademik";
import { copySchedulesBetweenYears } from "@/services/jadwal-mutation-service";
import {
  activateTahunAkademik,
  createTahunAkademik,
  deleteTahunAkademik,
  updateTahunAkademik,
} from "@/services/master-data-service";
import type { ActionResult } from "@/types";

function revalidateTahunAkademikPaths() {
  invalidateMasterAndJadwalCache();
  revalidatePath("/admin/tahun-akademik");
  revalidatePath("/admin/jadwal");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/jadwal");
  revalidatePath("/matrix");
  revalidatePath("/ruang-kosong");
}

export async function createTahunAkademikAction(
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateTahunAkademikInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await createTahunAkademik(parsed.data);
    revalidateTahunAkademikPaths();
    return { ok: true, message: "Tahun akademik berhasil ditambahkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function updateTahunAkademikAction(
  id: string,
  input: FormData | Record<string, unknown>
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const parsed = validateTahunAkademikInput(normalizePayload(input));
    if (!parsed.success) {
      return { ok: false, message: parsed.message, errors: parsed.errors };
    }
    const data = await updateTahunAkademik(id, parsed.data);
    revalidateTahunAkademikPaths();
    return { ok: true, message: "Tahun akademik berhasil diperbarui", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function activateTahunAkademikAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const data = await activateTahunAkademik(id);
    revalidateTahunAkademikPaths();
    return { ok: true, message: "Semester berhasil diaktifkan", data };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function deleteTahunAkademikAction(
  id: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    await deleteTahunAkademik(id);
    revalidateTahunAkademikPaths();
    return { ok: true, message: "Tahun akademik berhasil dihapus" };
  } catch (err) {
    return handleActionError(err);
  }
}

export async function copySchedulesAction(
  sourceId: string,
  targetId: string
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const res = await copySchedulesBetweenYears(sourceId, targetId);
    revalidateTahunAkademikPaths();
    return {
      ok: true,
      message: `Berhasil menyalin ${res.copiedCount} jadwal${
        res.skippedCount > 0 ? ` (${res.skippedCount} jadwal dilewati karena bentrok)` : ""
      }.`,
      data: res,
    };
  } catch (err) {
    return handleActionError(err);
  }
}
