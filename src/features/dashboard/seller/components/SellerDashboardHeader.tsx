"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LogOut,
  Package,
  PlusCircle,
  Store,
  UserRound,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut } from "@/lib/auth-client";

const menuItemClass =
  "cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-workspace focus:bg-teal-soft focus:text-teal";

function SellerDashboardHeader() {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  async function handleSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
      router.push("/");
      router.refresh();
    }
  }

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-workspace">
          Seller overview
        </h1>
        <p className="mt-1.5 text-sm text-subtle">
          Here&apos;s what&apos;s happening with your marketplace today.
        </p>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="group inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-hairline bg-white px-5 text-[13px] font-semibold text-workspace shadow-[0_1px_2px_rgba(15,28,45,0.04)] transition-colors outline-none hover:border-teal/40 hover:bg-teal-soft focus-visible:ring-3 focus-visible:ring-teal/25 data-[popup-open]:border-teal/40 data-[popup-open]:bg-teal-soft"
            >
              Profile
              <ChevronDown
                className="size-4 text-subtle transition-transform group-data-[popup-open]:rotate-180"
                aria-hidden="true"
              />
            </button>
          }
        />
        <DropdownMenuContent
          align="end"
          sideOffset={10}
          className="w-60 min-w-60 rounded-xl border border-hairline bg-white p-1.5 text-workspace shadow-[0_18px_50px_-20px_rgba(15,28,45,0.35)] ring-0"
        >
          <DropdownMenuGroup>
            <DropdownMenuLabel className="px-2.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-subtle uppercase">
              My seller account
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="bg-hairline" />
          <DropdownMenuGroup>
            <DropdownMenuItem
              render={<Link href="/dashboard/seller/settings" />}
              className={menuItemClass}
            >
              <UserRound className="size-4 text-teal" aria-hidden="true" />
              Profile settings
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/dashboard/seller/listings" />}
              className={menuItemClass}
            >
              <Store className="size-4 text-teal" aria-hidden="true" />
              My listings
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/dashboard/seller/orders" />}
              className={menuItemClass}
            >
              <Package className="size-4 text-teal" aria-hidden="true" />
              Sales &amp; orders
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link href="/dashboard/seller/listings/add" />}
              className={menuItemClass}
            >
              <PlusCircle className="size-4 text-teal" aria-hidden="true" />
              Add listing
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator className="bg-hairline" />
          <DropdownMenuItem
            variant="destructive"
            disabled={isSigningOut}
            onClick={() => void handleSignOut()}
            className="cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <LogOut className="size-4" aria-hidden="true" />
            {isSigningOut ? "Logging out..." : "Logout"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

export { SellerDashboardHeader };
