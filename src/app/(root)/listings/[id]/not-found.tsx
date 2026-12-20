import Link from "next/link";
import { PackageSearch } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ListingNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-[1240px] flex-col items-center gap-3 px-4 py-16 text-center sm:px-6">
      <PackageSearch className="size-10 text-slate-300" aria-hidden="true" />
      <h1 className="text-2xl font-bold tracking-[-0.025em] text-ink">
        Listing not found
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This listing may have been removed or is no longer available.
      </p>
      <Button
        render={<Link href="/listings" />}
        variant="outline"
        className="mt-2 h-9 rounded-lg border-brand/40 px-4 text-sm font-semibold text-brand shadow-none hover:border-brand hover:bg-brand-soft hover:text-brand"
      >
        Browse listings
      </Button>
    </div>
  );
}
