import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getFilterOptions } from "@/services/schedule-query-service";

export async function GET() {
  try {
    const data = await getFilterOptions();
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return handleApiError(err);
  }
}
