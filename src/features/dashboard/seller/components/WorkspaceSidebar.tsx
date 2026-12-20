"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { sellerWorkspaceNav } from "@/features/dashboard/seller/data";
import { cn } from "@/lib/utils";

function WorkspaceLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Bechedaw.com home"
      className="inline-flex items-center rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-mint/40"
    >
      <span className="text-[25px] leading-none font-extrabold tracking-[-0.03em] text-white">
        bechedaw<span className="text-mint">.com</span>
      </span>
    </Link>
  );
}

function WorkspaceNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Seller workspace" className="flex flex-col gap-2.5">
      {sellerWorkspaceNav.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-[38px] items-center rounded-[9px] px-5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-mint/40",
              active
                ? "bg-workspace-accent font-semibold text-white"
                : "font-normal text-workspace-foreground hover:bg-workspace-accent/60 hover:text-white"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function WorkspaceNavPanel({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col px-4 py-7">
      <div className="px-3">
        <WorkspaceLogo onClick={onNavigate} />
      </div>
      <p className="mt-12 px-3 text-[10px] font-bold tracking-[0.12em] text-workspace-muted uppercase">
        Seller workspace
      </p>
      <div className="mt-3">
        <WorkspaceNavLinks onNavigate={onNavigate} />
      </div>
    </div>
  );
}

/** Desktop workspace sidebar (dark panel from the seller dashboard design). */
function WorkspaceSidebar() {
  return <WorkspaceNavPanel />;
}

/** Mobile trigger + sheet with the same workspace navigation. */
function WorkspaceMobileNav() {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="h-9 gap-2 rounded-lg border-hairline bg-white px-3 text-sm font-semibold text-workspace hover:bg-teal-soft"
          />
        }
      >
        <MenuIcon className="size-4" aria-hidden="true" />
        Workspace
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[280px] gap-0 border-0 bg-workspace p-0 text-workspace-foreground sm:max-w-[280px]"
      >
        <SheetHeader className="sr-only">
          <SheetTitle>Seller workspace</SheetTitle>
          <SheetDescription>
            Navigate between your seller dashboard sections.
          </SheetDescription>
        </SheetHeader>
        <WorkspaceNavPanel onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export { WorkspaceMobileNav, WorkspaceSidebar };
