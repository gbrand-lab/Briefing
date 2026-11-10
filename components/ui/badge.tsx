import type { BriefingStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/selectors";
import { cn } from "@/lib/utils";

const styles: Record<BriefingStatus, string> = {
  pending: "bg-neutral-100 text-neutral-600 ring-neutral-200",
  in_progress: "bg-gold-50 text-gold-700 ring-gold-200",
  submitted: "bg-success-soft text-success ring-success/20",
  archived: "bg-neutral-100 text-neutral-500 ring-neutral-200",
};
const dots: Record<BriefingStatus, string> = { pending: "bg-neutral-400", in_progress: "bg-gold", submitted: "bg-success", archived: "bg-neutral-400" };

export function StatusBadge({ status, className }: { status: BriefingStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", styles[status], className)}>
      <span className={cn("size-1.5 rounded-full", dots[status])} aria-hidden />{STATUS_LABEL[status]}
    </span>
  );
}
export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600", className)}>{children}</span>;
}
