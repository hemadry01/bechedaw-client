import type { ApiListing } from "@/features/listing/types";
import type { ListingOption } from "./data";

const NETWORK_ERROR =
  "Unable to reach the marketplace service. Please try again.";

export type CreateListingInput = {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  condition: "new" | "used";
  location: string;
  /** Public imgbb URLs, in display order. */
  images: string[];
  /**
   * Admin only: the seller account the listing belongs to.
   * Seller accounts are identified from their session instead.
   */
  sellerId?: string;
};

type ListingPayload = {
  success?: boolean;
  message?: string;
  data?: ApiListing;
};

/** Creates a listing through the app's admin/seller listings route. */
export async function createListing(
  input: CreateListingInput
): Promise<{ listing?: ApiListing; error?: string }> {
  try {
    const response = await fetch("/api/listings", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    const payload = (await response
      .json()
      .catch(() => null)) as ListingPayload | null;

    if (!response.ok || payload?.success === false || !payload?.data) {
      return {
        error: payload?.message ?? "The listing could not be created.",
      };
    }

    return { listing: payload.data };
  } catch {
    return { error: NETWORK_ERROR };
  }
}

type SellerRecord = {
  _id?: string;
  name?: string | null;
  email?: string | null;
};

/** Admin: loads the seller accounts a listing can be created for. */
export async function fetchSellerOptions(): Promise<{
  sellers: ListingOption[];
  error?: string;
}> {
  try {
    const response = await fetch("/api/sellers", {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
      data?: SellerRecord[];
    } | null;

    if (!response.ok) {
      return {
        sellers: [],
        error: payload?.message ?? "Seller accounts could not be loaded.",
      };
    }

    return {
      sellers: (payload?.data ?? [])
        .filter((seller) => seller?._id)
        .map((seller) => ({
          value: String(seller._id),
          label: seller.name
            ? `${seller.name}${seller.email ? ` (${seller.email})` : ""}`
            : String(seller.email ?? seller._id),
        })),
    };
  } catch {
    return { sellers: [], error: NETWORK_ERROR };
  }
}
