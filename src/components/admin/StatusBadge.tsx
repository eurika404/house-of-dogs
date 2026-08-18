const STYLES: Record<string, string> = {
  draft: "bg-stone-100 text-stone-700",
  in_review: "bg-amber-100 text-amber-800",
  approved: "bg-sky-100 text-sky-800",
  scheduled: "bg-violet-100 text-violet-800",
  published: "bg-emerald-100 text-emerald-800",
  suspended: "bg-red-100 text-red-800",
  archived: "bg-stone-200 text-stone-600",
  pending_review: "bg-amber-100 text-amber-800",
  queued: "bg-stone-100 text-stone-700",
  running: "bg-sky-100 text-sky-800",
  completed: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
};

const LABELS: Record<string, string> = {
  draft: "Draft",
  in_review: "In review",
  approved: "Approved",
  scheduled: "Scheduled",
  published: "Published",
  suspended: "Suspended",
  archived: "Archived",
  pending_review: "Pending review",
  queued: "Queued",
  running: "Running",
  completed: "Completed",
  partial: "Partial",
  failed: "Failed",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`badge ${STYLES[status] ?? "bg-stone-100 text-stone-700"}`}>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === "published" || status === "completed"
            ? "bg-current"
            : status === "failed" || status === "suspended"
              ? "bg-current"
              : "bg-current"
        }`}
      />
      {LABELS[status] ?? status}
    </span>
  );
}
