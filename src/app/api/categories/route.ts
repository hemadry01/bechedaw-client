import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callCategoriesApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/category/server";

/**
 * Lists every category (including inactive ones) from the Bechedaw API.
 * The underlying endpoint is public, so no session is required.
 */
export async function GET() {
  if (!API_BASE_URL) return serviceUnavailable();

  try {
    const { payload, status } = await callCategoriesApi("");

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
