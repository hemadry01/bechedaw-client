"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, MenuIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { adminWorkspaceNav } from "@/features/dashboard/admin/data";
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
  // Groups start expanded when one of their children is the current page;
  // the user can open/close them like a dropdown.
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(
    {}
  );

  const linkClasses = (active: boolean, nested = false) =>
    cn(
      "flex items-center rounded-[9px] pr-5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-mint/40",
      nested ? "h-[34px] pl-9 text-[13px]" : "h-[38px] pl-5 text-sm",
      active
        ? "bg-workspace-accent font-semibold text-white"
        : "font-normal text-workspace-foreground hover:bg-workspace-accent/60 hover:text-white"
    );

  return (
    <nav aria-label="Admin workspace" className="flex flex-col gap-2.5">
      {adminWorkspaceNav.map((item) => {
        if (item.children?.length) {
          const groupActive = item.children.some(
            (child) =>
              pathname === child.href ||
              pathname.startsWith(`${child.href}/`)
          );
          const open = openGroups[item.href] ?? groupActive;
          const childrenId = `workspace-nav-${item.href.replace(/\W+/g, "-")}`;

          return (
            <div key={item.href} className="flex flex-col gap-1">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={childrenId}
                onClick={() =>
                  setOpenGroups((groups) => ({
                    ...groups,
                    [item.href]: !open,
                  }))
                }
                className={cn(
                  "flex h-[38px] items-center justify-between rounded-[9px] px-5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-mint/40",
                  groupActive
                    ? "font-semibold text-white"
                    : "font-normal text-workspace-foreground hover:bg-workspace-accent/60 hover:text-white"
                )}
              >
                {item.label}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "size-4 shrink-0 transition-transform",
                    open && "rotate-180"
                  )}
                />
              </button>
              {open ? (
                <div id={childrenId} className="flex flex-col gap-1">
                  {item.children.map((child) => {
                    const active = pathname === child.href;

                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={linkClasses(active, true)}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        }

        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={linkClasses(active)}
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
        Admin workspace
      </p>
      <div className="mt-3">
        <WorkspaceNavLinks onNavigate={onNavigate} />
      </div>
    </div>
  );
}

/** Desktop workspace sidebar (dark panel from the admin dashboard design). */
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
          <SheetTitle>Admin workspace</SheetTitle>
          <SheetDescription>
            Navigate between your admin dashboard sections.
          </SheetDescription>
        </SheetHeader>
        <WorkspaceNavPanel onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

export { WorkspaceMobileNav, WorkspaceSidebar };
