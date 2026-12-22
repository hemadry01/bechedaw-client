import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PAYMENT_STATUS_LABELS, type PaymentStatus } from "../types";

const STATUS_STYLES: Record<PaymentStatus, string> = {
  unpaid: "bg-slate-100 text-slate-600",
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-teal-soft text-teal",
  failed: "bg-destructive/10 text-destructive",
  cancelled: "bg-destructive/10 text-destructive",
};

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge
      className={cn(
        "h-6 rounded-full px-2.5 text-[11px] font-semibold",
        STATUS_STYLES[status]
      )}
    >
      {PAYMENT_STATUS_LABELS[status]}
    </Badge>
  );
}

export { PaymentStatusBadge };
