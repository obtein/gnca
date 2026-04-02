import { cn } from "@/lib/utils";
import type { PostStatus, RunStatus } from "@/lib/types";

const postStatusConfig: Record<PostStatus, { label: string; className: string }> = {
  pending: { label: "Bekliyor", className: "bg-yellow-400/10 text-yellow-400" },
  approved: { label: "Onaylandi", className: "bg-blue-400/10 text-blue-400" },
  published: { label: "Yayinda", className: "bg-green-400/10 text-green-400" },
  rejected: { label: "Reddedildi", className: "bg-red-400/10 text-red-400" },
  failed: { label: "Basarisiz", className: "bg-red-400/10 text-red-400" },
};

const runStatusConfig: Record<RunStatus, { label: string; className: string }> = {
  running: { label: "Calisiyor", className: "bg-blue-400/10 text-blue-400" },
  success: { label: "Basarili", className: "bg-green-400/10 text-green-400" },
  failed: { label: "Basarisiz", className: "bg-red-400/10 text-red-400" },
};

export function PostStatusBadge({ status }: { status: PostStatus }) {
  const config = postStatusConfig[status];
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", config.className)}>
      {config.label}
    </span>
  );
}

export function RunStatusBadge({ status }: { status: RunStatus }) {
  const config = runStatusConfig[status];
  return (
    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", config.className)}>
      {config.label}
    </span>
  );
}
