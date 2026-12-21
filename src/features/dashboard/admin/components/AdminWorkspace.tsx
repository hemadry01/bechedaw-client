"use client";

import * as React from "react";

import { Spinner } from "@/components/ui/spinner";
import { useRequireRole } from "@/features/auth/hooks/use-require-role";
import {
  WorkspaceMobileNav,
  WorkspaceSidebar,
} from "@/features/dashboard/admin/components/WorkspaceSidebar";

/**
 * Admin dashboard shell: guards the route, then renders the dark workspace
 * sidebar (from the design) next to the page content.
 */
function AdminWorkspace({ children }: { children: React.ReactNode }) {
  const { isReady } = useRequireRole("ADMIN");

  if (!isReady) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-canvas">
        <Spinner className="size-6 text-teal" />
      </main>
    );
  }

  return (
    <div className="bg-canvas">
      <div className="flex w-full">
        <aside className="sticky top-0 hidden h-svh w-[250px] shrink-0 overflow-y-auto bg-workspace lg:flex lg:flex-col">
          <WorkspaceSidebar />
        </aside>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <div className="mb-5 lg:hidden">
            <WorkspaceMobileNav />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}

export { AdminWorkspace };
