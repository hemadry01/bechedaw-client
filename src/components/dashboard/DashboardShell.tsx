"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/auth-client";
import {
  getDashboardPath,
  getRoleLabel,
  getUserRole,
  type UserRole,
} from "@/lib/user-role";
import { cn } from "@/lib/utils";

/**
 * Icon keys the dashboard pages can pass to the shell.
 * Pages are Server Components, so they can only send serializable values
 * across the boundary; the actual icon components are resolved here.
 */
const DASHBOARD_ICONS = {
  buyer: ShoppingBag,
  seller: Store,
  listings: Store,
  orders: Package,
  settings: Settings,
} satisfies Record<string, LucideIcon>;

type DashboardIcon = keyof typeof DASHBOARD_ICONS;

function DashboardShell({
  title,
  description,
  icon,
  requiredRole,
  children,
}: {
  title: string;
  description: string;
  icon: DashboardIcon;
  requiredRole?: UserRole;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = getUserRole(user?.role);
  const isRoleMismatch = Boolean(requiredRole) && role !== requiredRole;
  const Icon = DASHBOARD_ICONS[icon];

  React.useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/sign-in");
      return;
    }
    if (requiredRole && role !== requiredRole) {
      router.replace(getDashboardPath(role));
    }
  }, [isPending, requiredRole, role, router, user]);

  if (isPending || !user || isRoleMismatch) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="size-6 text-brand" />
      </main>
    );
  }

  const navItems: {
    label: string;
    href: string;
    icon: LucideIcon;
  }[] = [
    {
      label: "Dashboard",
      href: getDashboardPath(role),
      icon: LayoutDashboard,
    },
    ...(role === "SELL"
      ? [
          {
            label: "My Listings",
            href: "/dashboard/seller/listings",
            icon: Store,
          },
        ]
      : []),
    { label: "My Orders", href: "/dashboard/orders", icon: Package },
    {
      label: "Profile Settings",
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  return (
    <main className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 px-4 py-10 sm:px-6">
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="gap-5 px-6 pt-2 sm:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar className="size-11 border border-slate-200 bg-brand-soft">
                {user.image ? (
                  <AvatarImage
                    src={user.image}
                    alt={`${user.name}'s profile picture`}
                  />
                ) : null}
                <AvatarFallback className="bg-brand-soft text-brand">
                  <UserRound className="size-5" aria-hidden="true" />
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {user.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              {getRoleLabel(role)}
            </span>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.12em] text-brand uppercase">
              <Icon className="size-4" aria-hidden="true" />
              {getRoleLabel(role)} Dashboard
            </p>
            <CardTitle className="mt-1.5 text-2xl font-bold tracking-[-0.03em] text-ink">
              {title}
            </CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-4 sm:px-8">
          <nav
            aria-label="Dashboard navigation"
            className="flex flex-wrap gap-2 border-t border-slate-100 pt-4"
          >
            {navItems.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const NavIcon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-brand/25",
                    active
                      ? "bg-brand text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
                      : "text-ink hover:bg-brand-soft hover:text-brand"
                  )}
                >
                  <NavIcon className="size-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </CardContent>
      </Card>

      {children}
    </main>
  );
}

export { DashboardShell };
export default DashboardShell;
