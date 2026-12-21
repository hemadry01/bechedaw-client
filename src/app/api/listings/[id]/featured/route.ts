import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callListingsApi,
  requireAdmin,
  serviceUnavailable,
} from "@/features/listing/server";

/** Toggles a listing's featured flag (admin only). */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await params;

  try {
    const { payload, status } = await callListingsApi(
      `/${encodeURIComponent(id)}/featured`,
      { method: "PATCH" }
    );

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the marketplace service.",
      },
      { status }
    );
  } catch {
    return serviceUnavailable();
  }
}
