"use client";

import { UserRound } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSession } from "@/lib/auth-client";
import { getRoleLabel } from "@/lib/user-role";

/** Read-only profile card shared by the buyer and seller dashboards. */
function ProfileDetailsCard() {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <Card className="rounded-[18px] py-5 ring-hairline">
      <CardHeader className="px-7 pb-3">
        <CardTitle className="text-lg font-bold text-workspace">
          Profile details
        </CardTitle>
        <CardDescription>
          This is the information shown on your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="px-7">
        {user ? (
          <dl className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
            <Avatar className="size-16 border border-slate-200 bg-brand-soft">
              {user.image ? (
                <AvatarImage
                  src={user.image}
                  alt={`${user.name}'s profile picture`}
                />
              ) : null}
              <AvatarFallback className="bg-brand-soft text-brand">
                <UserRound className="size-7" aria-hidden="true" />
              </AvatarFallback>
            </Avatar>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Name
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {user.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Email
                </dt>
                <dd className="mt-1 truncate text-sm font-semibold text-ink">
                  {user.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Account type
                </dt>
                <dd className="mt-1 text-sm font-semibold text-ink">
                  {getRoleLabel(user.role)}
                </dd>
              </div>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">Loading profile…</p>
        )}
      </CardContent>
    </Card>
  );
}

export { ProfileDetailsCard };
