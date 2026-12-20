import { NextResponse } from "next/server";

const API_BASE_URL = process.env.BASE_URL;

function serviceUnavailable() {
  return NextResponse.json(
    { success: false, message: "The listing service is unavailable." },
    { status: 502 }
  );
}

/**
 * Records a view for a listing.
 * The browser cannot call the backend directly (BASE_URL is server-only), so
 * the details page posts here and this route forwards to the listing API.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!API_BASE_URL) return serviceUnavailable();

  const { id } = await params;

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/listings/${encodeURIComponent(id)}/view`,
      {
        method: "POST",
        headers: { Accept: "application/json" },
        cache: "no-store",
      }
    );
    const payload: unknown = await response.json().catch(() => null);

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the listing service.",
      },
      { status: response.status }
    );
  } catch {
    return serviceUnavailable();
  }
}
