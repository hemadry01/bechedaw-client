"use client";

import * as React from "react";

import { Spinner } from "@/components/ui/spinner";
import { useRequireRole } from "@/features/auth/hooks/use-require-role";
import {
  WorkspaceMobileNav,
  WorkspaceSidebar,
} from "@/features/dashboard/seller/components/WorkspaceSidebar";

/**
 * Seller dashboard shell: guards the route, then renders the dark workspace
 * sidebar (from the design) next to the page content.
 */
function SellerWorkspace({ children }: { children: React.ReactNode }) {
  const { isReady } = useRequireRole("SELL");

  return (
    <div className="bg-canvas">
      <div className="mx-auto flex w-full max-w-[1240px]">
        <aside className="sticky top-16 hidden h-[calc(100svh_-_4rem)] w-[250px] shrink-0 overflow-y-auto bg-workspace lg:flex lg:flex-col">
          <WorkspaceSidebar />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <div className="mb-5 lg:hidden">
            <WorkspaceMobileNav />
          </div>
          {/*
           * Keep the segment in the render tree while the session resolves so
           * Next.js can validate its instant navigation during prerendering.
           */}
          <div className={isReady ? "contents" : "hidden"}>{children}</div>
          {!isReady && (
            <div className="flex min-h-[60vh] items-center justify-center">
              <Spinner className="size-6 text-teal" />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export { SellerWorkspace };
