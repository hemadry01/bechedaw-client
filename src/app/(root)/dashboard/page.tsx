"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Spinner } from "@/components/ui/spinner";
import { useSession } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/user-role";

const DashboardPage = () => {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  React.useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/sign-in");
      return;
    }
    router.replace(getDashboardPath(session.user.role));
  }, [isPending, router, session]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center">
      <Spinner className="size-6 text-brand" />
    </main>
  );
};

export default DashboardPage;
