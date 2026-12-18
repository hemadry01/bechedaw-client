"use client";

import { Settings, UserRound } from "lucide-react";

import { DashboardShell } from "@/components/dashboard/DashboardShell";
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

const ProfileSettingsPage = () => {
  const { data: session } = useSession();
  const user = session?.user;

  return (
    <DashboardShell
      title="Profile Settings"
      description="View and manage the details connected to your Bechedaw account."
      icon={Settings}
    >
      <Card className="rounded-2xl ring-slate-200/80">
        <CardHeader className="px-6 pt-2 sm:px-8">
          <CardTitle className="text-lg font-bold tracking-[-0.02em] text-ink">
            Profile details
          </CardTitle>
          <CardDescription>
            This is the information shown on your account.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-8 sm:px-8">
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
    </DashboardShell>
  );
};

export default ProfileSettingsPage;
