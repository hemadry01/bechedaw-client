import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callCategoriesApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/category/server";

/**
 * Lists categories (including inactive ones) from the Bechedaw API.
 * Supports `page` and `limit` query params (backend defaults to 12 per page)
 * and returns the paginated `data` + `meta` payload.
 * The underlying endpoint is public, so no session is required.
 */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const { search } = new URL(request.url);

  try {
    const { payload, status } = await callCategoriesApi(search);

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

/** Creates a category (admin only). */
export async function POST(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    description?: unknown;
    image?: unknown;
  } | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";

  if (!name) {
    return NextResponse.json(
      { success: false, message: "Category name is required." },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callCategoriesApi("", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        description:
          typeof body?.description === "string" ? body.description.trim() : "",
        image: typeof body?.image === "string" ? body.image.trim() : "",
        isActive: true,
      }),
    });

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
