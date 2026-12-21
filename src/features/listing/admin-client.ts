import type { AdminListingStatus } from "./types";

const NETWORK_ERROR =
  "Unable to reach the marketplace service. Please try again.";

/** Admin: changes a listing's moderation status. */
export async function updateListingStatus(
  id: string,
  status: AdminListingStatus
): Promise<{ error?: string }> {
  return mutate(`/api/listings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

/** Admin: features or unfeatures a listing. */
export async function toggleListingFeatured(
  id: string
): Promise<{ error?: string }> {
  return mutate(`/api/listings/${encodeURIComponent(id)}/featured`, {
    method: "PATCH",
  });
}

/** Admin: permanently removes a listing. */
export async function deleteListing(id: string): Promise<{ error?: string }> {
  return mutate(`/api/listings/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

async function mutate(
  url: string,
  init: { method: string; body?: string }
): Promise<{ error?: string }> {
  try {
    const response = await fetch(url, {
      method: init.method,
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
      body: init.body,
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      return {
        error: payload?.message ?? "The listing could not be updated.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
