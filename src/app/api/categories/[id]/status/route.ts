import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callCategoriesApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/category/server";

/** Activates or deactivates a category (admin only). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    isActive?: unknown;
  } | null;

  if (typeof body?.isActive !== "boolean") {
    return NextResponse.json(
      { success: false, message: "isActive must be true or false." },
      { status: 400 }
    );
  }

  const { id } = await params;

  try {
    const { payload, status } = await callCategoriesApi(
      `/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: body.isActive }),
      }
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
