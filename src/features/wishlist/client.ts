import { toWishlistItem } from "./mappers";
import type { ApiWishlistItem, WishlistItem } from "./types";

type WishlistPayload = {
  message?: string;
  data?: unknown;
};

const NETWORK_ERROR =
  "Unable to reach the wishlist service. Please try again.";

async function readPayload(response: Response): Promise<WishlistPayload | null> {
  return response.json().catch(() => null);
}

/** Buyer: loads the signed-in user's wishlist. */
export async function fetchMyWishlist(): Promise<{
  items: WishlistItem[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/wishlist", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      return {
        items: [],
        error: payload?.message ?? "Your wishlist could not be loaded.",
      };
    }

    const items = (Array.isArray(payload?.data)
      ? (payload.data as ApiWishlistItem[])
      : []
    )
      .map(toWishlistItem)
      .filter((item): item is WishlistItem => item !== null);

    return { items };
  } catch {
    return { items: [], error: NETWORK_ERROR };
  }
}

/** Buyer: adds or removes a listing from the wishlist. */
export async function toggleWishlist(
  listingId: string
): Promise<{ wishlisted?: boolean; error?: string }> {
  try {
    const response = await fetch("/api/wishlist", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ listingId }),
    });
    const payload = (await readPayload(response)) as {
      message?: string;
      data?: { wishlisted?: boolean };
    } | null;

    if (!response.ok) {
      return {
        error: payload?.message ?? "The wishlist could not be updated.",
      };
    }

    return { wishlisted: payload?.data?.wishlisted };
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/** Buyer: whether one listing is saved. */
export async function checkWishlist(
  listingId: string
): Promise<{ wishlisted: boolean; error?: string }> {
  try {
    const response = await fetch(
      `/api/wishlist/check/${encodeURIComponent(listingId)}`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
    const payload = (await readPayload(response)) as {
      message?: string;
      data?: { wishlisted?: boolean };
    } | null;

    if (!response.ok) {
      return {
        wishlisted: false,
        error: payload?.message ?? "The wishlist could not be checked.",
      };
    }

    return { wishlisted: payload?.data?.wishlisted === true };
  } catch {
    return { wishlisted: false, error: NETWORK_ERROR };
  }
}

/** Buyer: removes one listing from the wishlist. */
export async function removeWishlistListing(
  listingId: string
): Promise<{ error?: string }> {
  try {
    const response = await fetch(
      `/api/wishlist/listing/${encodeURIComponent(listingId)}`,
      { method: "DELETE" }
    );

    if (!response.ok) {
      const payload = await readPayload(response);
      return {
        error: payload?.message ?? "The listing could not be removed.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}

/** Buyer: empties the wishlist. */
export async function clearWishlist(): Promise<{ error?: string }> {
  try {
    const response = await fetch("/api/wishlist", { method: "DELETE" });

    if (!response.ok) {
      const payload = await readPayload(response);
      return {
        error: payload?.message ?? "The wishlist could not be cleared.",
      };
    }

    return {};
  } catch {
    return { error: NETWORK_ERROR };
  }
}
