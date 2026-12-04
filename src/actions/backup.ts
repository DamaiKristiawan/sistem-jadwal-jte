"use server";

import { revalidatePath } from "next/cache";
import { handleActionError } from "@/lib/api-helpers";
import { requireAdminAction } from "@/lib/dal";
import { restoreDatabaseBackup } from "@/services/backup-service";
import type { ActionResult } from "@/types";

export async function restoreBackupAction(
  backupJson: unknown,
  mode: "merge" | "replace"
): Promise<ActionResult> {
  try {
    await requireAdminAction();
    const data = await restoreDatabaseBackup(backupJson, mode);

    revalidatePath("/", "layout");
    revalidatePath("/admin", "layout");

    return {
      ok: true,
      message: `Pemulihan data (${mode === "replace" ? "Timpa Penuh" : "Gabung"}) berhasil diselesaikan.`,
      data,
    };
  } catch (err) {
    return handleActionError(err);
  }
}
