import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callCategoriesApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/category/server";

/** Updates a category's name, description or image (admin only). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    description?: unknown;
    image?: unknown;
  } | null;

  const update: Record<string, string> = {};

  if (typeof body?.name === "string" && body.name.trim()) {
    update.name = body.name.trim();
  }
  if (typeof body?.description === "string") {
    update.description = body.description.trim();
  }
  if (typeof body?.image === "string") {
    update.image = body.image.trim();
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json(
      { success: false, message: "Nothing to update." },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    const { payload, status } = await callCategoriesApi(
      `/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      }
    );

    const result = payload?.data as { matchedCount?: number } | undefined;

    if (status >= 200 && status < 300 && result?.matchedCount === 0) {
      return NextResponse.json(
        { success: false, message: "Category not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the category service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}

/** Deletes a category (admin only). */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;

  try {
    const { payload, status } = await callCategoriesApi(
      `/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the category service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
