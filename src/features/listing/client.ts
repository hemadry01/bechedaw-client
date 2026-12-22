import { isPublicListing, sortFeaturedFirst } from "./filters";
import { toListing } from "./mappers";
import type { ApiListing, Listing } from "./types";

type ListingsPayload = {
  success?: boolean;
  message?: string;
  data?: ApiListing[];
};

const NETWORK_ERROR =
  "Unable to reach the marketplace service. Please try again.";

/** Loads the signed-in seller's own listings through the app's listings route. */
export async function fetchMyListings(): Promise<{
  listings: Listing[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/listings/my", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response
      .json()
      .catch(() => null)) as ListingsPayload | null;

    if (!response.ok || payload?.success === false) {
      return {
        listings: [],
        error: payload?.message ?? "Your listings could not be loaded.",
      };
    }

    return {
      listings: (Array.isArray(payload?.data) ? payload.data : [])
        .filter((listing) => listing?._id && listing?.title)
        .map(toListing),
    };
  } catch {
    return { listings: [], error: NETWORK_ERROR };
  }
}

/** Removes one of the signed-in seller's own listings. */
export async function deleteMyListing(id: string): Promise<{ error?: string }> {
  try {
    const response = await fetch(`/api/listings/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      return { error: payload?.message ?? "The listing could not be removed." };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/**
 * Searches listings by keyword through the app's listings search route.
 * Pass an `AbortSignal` to cancel stale requests while the user types.
 */
export async function searchListings(
  keyword: string,
  signal?: AbortSignal
): Promise<{ listings: Listing[]; error?: string }> {
  try {
    const response = await fetch(
      `/api/listings/search?keyword=${encodeURIComponent(keyword)}`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal,
      }
    );
    const payload = (await response
      .json()
      .catch(() => null)) as ListingsPayload | null;

    if (!response.ok || payload?.success === false) {
      return {
        listings: [],
        error: payload?.message ?? "Search results could not be loaded.",
      };
    }

    return {
      listings: sortFeaturedFirst(
        (Array.isArray(payload?.data) ? payload.data : [])
          .filter((listing) => listing?._id && listing?.title)
          .filter(isPublicListing)
          .map(toListing)
      ),
    };
  } catch (error) {
    // An aborted request is expected while typing - report no failure.
    if (error instanceof Error && error.name === "AbortError") {
      return { listings: [] };
    }

    return { listings: [], error: NETWORK_ERROR };
  }
}
