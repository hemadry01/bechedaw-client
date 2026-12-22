import { NextResponse } from "next/server";

import {
  API_BASE_URL,
  callUsersApi,
  getSession,
  serviceUnavailable,
  unauthorized,
  type UserApiPayload,
} from "@/features/profile/server";

/** Fields a user may change on their own profile (see the backend user model). */
const PROFILE_FIELDS = ["name", "image", "phone", "address", "bio"] as const;
type ProfileField = (typeof PROFILE_FIELDS)[number];

const unexpectedResponse: UserApiPayload = {
  success: false,
  message: "Unexpected response from the user service.",
};

/** The signed-in user's profile. */
export async function GET(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  try {
    const { payload, status } = await callUsersApi(
      `/${encodeURIComponent(session.user.id)}`
    );

    return NextResponse.json(payload ?? unexpectedResponse, { status });
  } catch {
    return serviceUnavailable();
  }
}

/**
 * Updates the signed-in user's profile.
 * Only the profile fields are forwarded; the id always comes from the session
 * and role/email can never be changed here.
 */
export async function PATCH(request: Request) {
  if (!API_BASE_URL) return serviceUnavailable();

  const session = await getSession(request);
  if (!session) return unauthorized();

  const body = (await request.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: "Profile payload is required." },
      { status: 400 }
    );
  }

  const update: Partial<Record<ProfileField, string>> = {};

  for (const field of PROFILE_FIELDS) {
    const value = body[field];

    if (value === undefined) continue;

    if (typeof value !== "string") {
      return NextResponse.json(
        { success: false, message: `${field} must be a string.` },
        { status: 400 }
      );
    }

    update[field] = value.trim();
  }

  if (Object.keys(update).length === 0) {
    return NextResponse.json(
      { success: false, message: "Nothing to update." },
      { status: 400 }
    );
  }

  if (update.name !== undefined && update.name.length === 0) {
    return NextResponse.json(
      { success: false, message: "Name cannot be empty." },
      { status: 400 }
    );
  }

  try {
    const { payload, status } = await callUsersApi(
      `/${encodeURIComponent(session.user.id)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(update),
      }
    );

    return NextResponse.json(payload ?? unexpectedResponse, { status });
  } catch {
    return serviceUnavailable();
  }
}
