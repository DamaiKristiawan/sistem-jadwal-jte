import { NextResponse } from "next/server";
import { handleApiError, safeParseJsonBody } from "@/lib/api-helpers";
import { invalidateMasterAndJadwalCache } from "@/lib/cache";
import { requireAdminApi } from "@/lib/dal";
import type { ValidationResult } from "@/lib/validations/common";

export function createCollectionHandlers<TInput, TRecord>(config: {
  list: () => Promise<TRecord[]>;
  validate: (raw: unknown) => ValidationResult<TInput>;
  create: (data: TInput) => Promise<TRecord>;
  createdMessage: string;
}) {
  async function GET() {
    const { errorResponse } = await requireAdminApi();
    if (errorResponse) return errorResponse;

    try {
      const data = await config.list();
      return NextResponse.json({ ok: true, data });
    } catch (err) {
      return handleApiError(err);
    }
  }

  async function POST(request: Request) {
    const { errorResponse } = await requireAdminApi();
    if (errorResponse) return errorResponse;

    const body = await safeParseJsonBody(request);
    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const parsed = config.validate(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.message, errors: parsed.errors },
        { status: 400 }
      );
    }

    try {
      const data = await config.create(parsed.data);
      invalidateMasterAndJadwalCache();
      return NextResponse.json(
        { ok: true, message: config.createdMessage, data },
        { status: 201 }
      );
    } catch (err) {
      return handleApiError(err);
    }
  }

  return { GET, POST };
}

export function createItemHandlers<TInput, TRecord>(config: {
  getById: (id: string) => Promise<TRecord | null>;
  validate: (raw: unknown) => ValidationResult<TInput>;
  update: (id: string, data: TInput) => Promise<TRecord>;
  remove: (id: string) => Promise<unknown>;
  notFoundMessage: string;
  updatedMessage: string;
  deletedMessage: string;
}) {
  type RouteContext = { params: Promise<{ id: string }> };

  async function GET(_request: Request, context: RouteContext) {
    const { errorResponse } = await requireAdminApi();
    if (errorResponse) return errorResponse;

    try {
      const { id } = await context.params;
      const data = await config.getById(id);
      if (!data) {
        return NextResponse.json(
          { ok: false, message: config.notFoundMessage },
          { status: 404 }
        );
      }
      return NextResponse.json({ ok: true, data });
    } catch (err) {
      return handleApiError(err);
    }
  }

  async function PUT(request: Request, context: RouteContext) {
    const { errorResponse } = await requireAdminApi();
    if (errorResponse) return errorResponse;

    const body = await safeParseJsonBody(request);
    if (!body) {
      return NextResponse.json(
        { ok: false, message: "Body JSON tidak valid" },
        { status: 400 }
      );
    }

    const parsed = config.validate(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: parsed.message, errors: parsed.errors },
        { status: 400 }
      );
    }

    try {
      const { id } = await context.params;
      const data = await config.update(id, parsed.data);
      invalidateMasterAndJadwalCache();
      return NextResponse.json({
        ok: true,
        message: config.updatedMessage,
        data,
      });
    } catch (err) {
      return handleApiError(err);
    }
  }

  async function PATCH(request: Request, context: RouteContext) {
    return PUT(request, context);
  }

  async function DELETE(_request: Request, context: RouteContext) {
    const { errorResponse } = await requireAdminApi();
    if (errorResponse) return errorResponse;

    try {
      const { id } = await context.params;
      await config.remove(id);
      invalidateMasterAndJadwalCache();
      return NextResponse.json({
        ok: true,
        message: config.deletedMessage,
      });
    } catch (err) {
      return handleApiError(err);
    }
  }

  return { GET, PUT, PATCH, DELETE };
}
