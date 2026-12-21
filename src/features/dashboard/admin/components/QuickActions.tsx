import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminQuickActions } from "@/features/dashboard/admin/data";

function QuickActions() {
  return (
    <Card className="gap-0 rounded-[18px] py-5 ring-hairline">
      <CardHeader className="px-6 pb-5">
        <CardTitle className="text-lg font-bold text-workspace">
          Quick actions
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-[22px] px-6">
        {adminQuickActions.map((action) => (
          <Button
            key={action.href}
            variant="ghost"
            render={<Link href={action.href} />}
            className="h-[54px] w-full justify-between rounded-[10px] bg-canvas px-4 text-[13px] font-semibold text-workspace hover:bg-teal-soft hover:text-workspace"
          >
            {action.label}
            <ArrowRight className="size-4 text-teal" aria-hidden="true" />
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}

export { QuickActions };
