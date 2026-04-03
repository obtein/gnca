"use client";

import { useState, useEffect, useCallback, Fragment } from "react";
import type { PipelineProgress, StepStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Rss,
  Shield,
  Brain,
  PenTool,
  Image,
  Database,
  Send,
  Check,
  Loader2,
  X,
  Clock,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

const STEP_ICONS: LucideIcon[] = [Rss, Shield, Brain, PenTool, Image, Database, Send];

const STATUS_STYLES: Record<StepStatus, string> = {
  pending: "border-zinc-700 bg-zinc-800/50 text-zinc-500",
  running: "border-blue-500 bg-blue-500/10 text-blue-400",
  completed: "border-green-500/50 bg-green-500/10 text-green-400",
  failed: "border-red-500 bg-red-500/10 text-red-400",
};

function StepStatusIcon({ status }: { status: StepStatus }) {
  switch (status) {
    case "completed":
      return <Check className="w-3.5 h-3.5" />;
    case "running":
      return <Loader2 className="w-3.5 h-3.5 animate-spin" />;
    case "failed":
      return <X className="w-3.5 h-3.5" />;
    default:
      return <Clock className="w-3.5 h-3.5" />;
  }
}

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function PipelineFlow() {
  const [progress, setProgress] = useState<PipelineProgress | null>(null);
  const [fetchError, setFetchError] = useState(false);
  const [consecutiveErrors, setConsecutiveErrors] = useState(0);

  const fetchProgress = useCallback(async () => {
    try {
      const res = await fetch("/api/pipeline/progress");
      if (!res.ok) {
        setFetchError(true);
        setConsecutiveErrors((prev) => prev + 1);
        return;
      }
      const data = await res.json();
      setProgress(data);
      setFetchError(false);
      setConsecutiveErrors(0);
    } catch {
      setFetchError(true);
      setConsecutiveErrors((prev) => prev + 1);
    }
  }, []);

  useEffect(() => {
    fetchProgress();

    let interval: number;
    if (consecutiveErrors > 0) {
      // Backoff on errors: 5s → 10s → 20s → 40s → max 60s
      interval = Math.min(5000 * Math.pow(2, consecutiveErrors - 1), 60000);
    } else if (progress?.active) {
      interval = 2500;
    } else {
      interval = 30000;
    }

    const id = setInterval(fetchProgress, interval);
    return () => clearInterval(id);
  }, [fetchProgress, progress?.active, consecutiveErrors]);

  if (!progress || progress.steps.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h3 className="text-sm font-semibold text-zinc-300 mb-3">Pipeline Adimlari</h3>
        {fetchError ? (
          <p className="text-red-400/70 text-xs">Pipeline durumu alinamiyor.</p>
        ) : (
          <p className="text-zinc-500 text-xs">Henuz pipeline calismasi yok.</p>
        )}
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-sm font-semibold text-zinc-300">Pipeline Adimlari</h3>
        <div className="flex items-center gap-2">
          {progress.active && (
            <span className="flex items-center gap-1.5 text-xs text-blue-400">
              <Loader2 className="w-3 h-3 animate-spin" />
              Calisiyor
            </span>
          )}
          {progress.status === "completed" && (
            <span className="flex items-center gap-1.5 text-xs text-green-400">
              <Check className="w-3 h-3" />
              Tamamlandi
            </span>
          )}
          {progress.status === "failed" && (
            <span className="flex items-center gap-1.5 text-xs text-red-400">
              <X className="w-3 h-3" />
              Basarisiz
            </span>
          )}
        </div>
      </div>

      {/* Desktop: horizontal flow */}
      <div className="hidden md:flex items-center gap-0">
        {progress.steps.map((step, i) => {
          const Icon = STEP_ICONS[i] || Rss;
          return (
            <Fragment key={step.step}>
              <div
                className={cn(
                  "flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg border min-w-[110px] transition-all",
                  STATUS_STYLES[step.status],
                  step.status === "running" && "animate-pulse"
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className="w-4 h-4" />
                  <StepStatusIcon status={step.status} />
                </div>
                <span className="text-[11px] font-medium text-center leading-tight">
                  {step.name}
                </span>
                {step.duration_ms != null && (
                  <span className="text-[10px] opacity-70">{formatMs(step.duration_ms)}</span>
                )}
                {step.detail && (
                  <span className="text-[10px] opacity-50">{step.detail}</span>
                )}
              </div>
              {i < progress.steps.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 min-w-[12px]",
                    step.status === "completed" ? "bg-green-500/40" : "bg-zinc-700"
                  )}
                />
              )}
            </Fragment>
          );
        })}
      </div>

      {/* Mobile: vertical flow */}
      <div className="flex md:hidden flex-col gap-0">
        {progress.steps.map((step, i) => {
          const Icon = STEP_ICONS[i] || Rss;
          return (
            <Fragment key={step.step}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all",
                  STATUS_STYLES[step.status],
                  step.status === "running" && "animate-pulse"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-medium">{step.name}</span>
                  {step.detail && (
                    <span className="text-[10px] opacity-50 ml-2">{step.detail}</span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {step.duration_ms != null && (
                    <span className="text-[10px] opacity-70">{formatMs(step.duration_ms)}</span>
                  )}
                  <StepStatusIcon status={step.status} />
                </div>
              </div>
              {i < progress.steps.length - 1 && (
                <div
                  className={cn(
                    "w-0.5 h-3 mx-auto",
                    step.status === "completed" ? "bg-green-500/40" : "bg-zinc-700"
                  )}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
