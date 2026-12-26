import { NextResponse } from "next/server";

import { callUsersApi } from "@/features/profile/server";
import { auth } from "@/lib/auth";
import { getUserRole } from "@/lib/user-role";

/**
 * Admin: paginated users list from the backend user API.
 * Supports page, limit, sort, order, search and role query parameters.
 */
export async function GET(request: Request) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);

  if (!session) {
    return NextResponse.json(
      { success: false, message: "Sign in to view users." },
      { status: 401 }
    );
  }

  if (getUserRole(session.user.role) !== "ADMIN") {
    return NextResponse.json(
      { success: false, message: "Only admins can view users." },
      { status: 403 }
    );
  }

  const input = new URL(request.url).searchParams;
  const params = new URLSearchParams();

  for (const key of ["page", "limit", "sort", "order", "search", "role"]) {
    const value = input.get(key);

    if (value !== null && value.trim() !== "") {
      params.set(key, value.trim());
    }
  }

  const query = params.toString();

  try {
    const { payload, status } = await callUsersApi(query ? `?${query}` : "");

    return NextResponse.json(
      payload ?? {
        success: false,
        message: "Unexpected response from the user service.",
      },
      { status }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "The user service is unavailable." },
      { status: 502 }
    );
  }
}
