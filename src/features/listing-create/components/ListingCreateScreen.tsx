"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck, Store } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ListingOption } from "../data";
import type { ListingCreateRole } from "../types";
import { ListingCreateForm } from "./ListingCreateForm";

const ROLE_OPTIONS = [
  { value: "SELL", label: "Seller", icon: Store },
  { value: "ADMIN", label: "Admin", icon: ShieldCheck },
] as const;

function RolePreviewToggle({
  role,
  onRoleChange,
}: {
  role: ListingCreateRole;
  onRoleChange: (role: ListingCreateRole) => void;
}) {
  return (
    <div className="w-full shrink-0 rounded-2xl border border-slate-200/80 bg-white/80 p-3 shadow-[0_1px_2px_rgba(15,28,45,0.04)] backdrop-blur-sm lg:w-[290px]">
      <p className="px-1 text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase">
        Preview as (design only)
      </p>
      <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {ROLE_OPTIONS.map((option) => {
          const active = role === option.value;
          const Icon = option.icon;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onRoleChange(option.value)}
              className={cn(
                "inline-flex h-9 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25",
                active
                  ? "bg-white text-brand shadow-sm"
                  : "text-subtle hover:text-ink"
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 px-1 text-[11px] leading-relaxed text-muted-foreground">
        Your signed-in role is applied in Phase 2.
      </p>
    </div>
  );
}

function ListingCreateScreen({
  initialRole = "SELL",
  categories,
}: {
  initialRole?: ListingCreateRole;
  /** Active categories from the marketplace API. */
  categories: ListingOption[];
}) {
  const [role, setRole] = React.useState<ListingCreateRole>(initialRole);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 md:py-10">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
      >
        <Link
          href="/"
          className="rounded transition-colors outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
        >
          Home
        </Link>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Sell</span>
        <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
        <span aria-current="page" className="font-medium text-ink">
          Create listing
        </span>
      </nav>

      <header className="relative mt-6 overflow-hidden rounded-2xl border border-brand/15 bg-[#f2faf6] px-5 py-6 sm:px-8 sm:py-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-brand/[0.07] blur-2xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-brand uppercase">
              <Store className="size-4" aria-hidden="true" />
              {role === "ADMIN" ? "Admin workspace" : "Seller workspace"}
            </p>
            <h1 className="mt-2 text-[30px] leading-tight font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
              Create a new <span className="text-brand">listing</span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-subtle sm:text-base">
              Add photos, pricing and details so buyers can find your item.
              Sellers list their own items; admins can create a listing on
              behalf of a seller.
            </p>
          </div>

          <RolePreviewToggle role={role} onRoleChange={setRole} />
        </div>
      </header>

      <ListingCreateForm role={role} categories={categories} />
    </div>
  );
}

export { ListingCreateScreen };
