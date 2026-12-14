import { cn } from "../../lib/utils";

const styleMap: Record<string, string> = {
  Running: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Completed: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Adequate: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Pass: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Low: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Success: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  Resolved: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",

  Warning: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  "Low Stock": "bg-amber-500/15 text-amber-500 border-amber-500/30",
  Delayed: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  Medium: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  Scheduled: "bg-blue-500/15 text-blue-500 border-blue-500/30",
  "In Progress": "bg-blue-500/15 text-blue-500 border-blue-500/30",
  Info: "bg-blue-500/15 text-blue-500 border-blue-500/30",
  Acknowledged: "bg-blue-500/15 text-blue-500 border-blue-500/30",

  Critical: "bg-red-500/15 text-red-500 border-red-500/30",
  "Critical Shortage": "bg-red-500/15 text-red-500 border-red-500/30",
  Fail: "bg-red-500/15 text-red-500 border-red-500/30",
  Halted: "bg-red-500/15 text-red-500 border-red-500/30",
  Overdue: "bg-red-500/15 text-red-500 border-red-500/30",
  High: "bg-orange-500/15 text-orange-500 border-orange-500/30",
  Active: "bg-red-500/15 text-red-500 border-red-500/30",

  Maintenance: "bg-purple-500/15 text-purple-500 border-purple-500/30",
  Offline: "bg-slate-500/15 text-slate-400 border-slate-500/30",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styleMap[status] || "bg-slate-500/15 text-slate-400 border-slate-500/30"
      )}
    >
      {status}
    </span>
  );
}
