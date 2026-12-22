"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { authClient, useSession } from "@/lib/auth-client";
import { checkWishlist, toggleWishlist } from "../client";

/**
 * Loads and toggles the signed-in user's wishlist state for one listing.
 * Guests are sent to sign-in with the current page as the return destination.
 */
export function useWishlistToggle(listingId: string) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [saved, setSaved] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const userId = session?.user?.id;

  React.useEffect(() => {
    if (!userId) return;

    let active = true;

    checkWishlist(listingId).then((result) => {
      if (active && !result.error) setSaved(result.wishlisted);
    });

    return () => {
      active = false;
    };
  }, [listingId, userId]);

  async function toggle(): Promise<void> {
    if (isBusy) return;

    setError(null);

    if (!userId) {
      const signIn = `/sign-in?redirect=${encodeURIComponent(pathname)}`;

      try {
        // The session may still be loading; ask better-auth directly.
        const { data } = await authClient.getSession();
        if (!data?.session) {
          router.push(signIn);
          return;
        }
      } catch {
        router.push(signIn);
        return;
      }
    }

    setIsBusy(true);
    const result = await toggleWishlist(listingId);
    setIsBusy(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.wishlisted !== undefined) {
      setSaved(result.wishlisted);
    }
  }

  return { saved: userId ? saved : false, isBusy, error, toggle };
}
