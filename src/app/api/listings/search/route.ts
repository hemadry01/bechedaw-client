import { NextResponse, type NextRequest } from "next/server";

import {
  API_BASE_URL,
  callListingsApi,
  serviceUnavailable,
} from "@/features/listing/server";

/**
 * Proxies the navbar search field to the backend listings search API.
 * `BASE_URL` is server-only, so the browser never calls it directly.
 */
export async function GET(request: NextRequest) {
  if (!API_BASE_URL) return serviceUnavailable();

  const keyword = request.nextUrl.searchParams.get("keyword")?.trim();

  if (!keyword) {
    return NextResponse.json(
      { success: false, message: "Search keyword is required." },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callListingsApi(
      `/search?keyword=${encodeURIComponent(keyword)}`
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
