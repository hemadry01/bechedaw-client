import { toProfile } from "./mappers";
import type { ApiProfile, Profile, ProfileUpdate } from "./types";

type UsersPayload = {
  message?: string;
  data?: ApiProfile;
};

const NETWORK_ERROR =
  "Unable to reach the profile service. Please try again.";

/** Loads the signed-in user's profile through the app's users route. */
export async function fetchMyProfile(): Promise<{
  profile?: Profile;
  error?: string;
}> {
  try {
    const response = await fetch("/api/users/me", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response
      .json()
      .catch(() => null)) as UsersPayload | null;

    if (!response.ok) {
      return { error: payload?.message ?? "Your profile could not be loaded." };
    }

    const profile = payload?.data ? toProfile(payload.data) : null;

    return profile
      ? { profile }
      : { error: "Your profile could not be loaded." };
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/** Saves profile changes for the signed-in user. */
export async function updateMyProfile(
  input: ProfileUpdate
): Promise<{ profile?: Profile; error?: string }> {
  try {
    const response = await fetch("/api/users/me", {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    const payload = (await response
      .json()
      .catch(() => null)) as UsersPayload | null;

    if (!response.ok) {
      return {
        error: payload?.message ?? "Your profile could not be updated.",
      };
    }

    const profile = payload?.data ? toProfile(payload.data) : null;

    return profile ? { profile } : {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
