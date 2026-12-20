"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";
import { getDashboardPath, getUserRole, type UserRole } from "@/lib/user-role";

/**
 * Guards a dashboard view: redirects guests to sign-in and users whose role
 * does not match `requiredRole` to their own dashboard.
 */
export function useRequireRole(requiredRole?: UserRole) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const role = getUserRole(user?.role);
  const isRoleMismatch = Boolean(requiredRole) && role !== requiredRole;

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

  return {
    user,
    role,
    isPending,
    isRoleMismatch,
    isReady: !isPending && Boolean(user) && !isRoleMismatch,
  };
}
