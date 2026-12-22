"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { useSession } from "@/lib/auth-client";
import { getUserRole } from "@/lib/user-role";

const BECOME_SELLER_PATH = "/dashboard/become-seller";

/** "Become a Seller" call-to-action strip. */
function BecomeSellerBanner() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = session?.user ? getUserRole(session.user.role) : null;
  // Sellers and admins already have seller access - no application needed.
  const isAlreadySeller = role === "SELL" || role === "ADMIN";

  function handleJoinNow() {
    if (!session?.user) {
      router.push(
        `/sign-in?redirect=${encodeURIComponent(BECOME_SELLER_PATH)}`
      );
      return;
    }

    router.push(BECOME_SELLER_PATH);
  }

  return (
    <section
      aria-labelledby="become-seller-heading"
      className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10"
    >
      <Item className="gap-4 rounded-xl bg-brand/10 px-4 py-4 sm:gap-5 sm:px-6">
        <ItemMedia className="size-12 self-center! rounded-lg bg-white/70 text-brand sm:size-14">
          <Store
            className="size-7 sm:size-8"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </ItemMedia>

        <ItemContent className="min-w-0 gap-0.5">
          <ItemTitle
            id="become-seller-heading"
            className="text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl"
          >
            Become a Seller
          </ItemTitle>
          <ItemDescription className="text-sm text-subtle">
            Start selling your unused items today!
          </ItemDescription>
        </ItemContent>

        <ItemActions className="w-full sm:w-auto">
          <Button
            type="button"
            onClick={handleJoinNow}
            disabled={isPending || isAlreadySeller}
            className="h-10 w-full rounded-lg bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark sm:w-auto"
          >
            Join Now
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </ItemActions>
      </Item>
    </section>
  );
}

export { BecomeSellerBanner };
export default BecomeSellerBanner;
