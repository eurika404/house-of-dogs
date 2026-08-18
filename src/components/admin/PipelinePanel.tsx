"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getPipelineStatus, triggerPipeline } from "@/lib/actions/pipeline";
import {
  PIPELINE_STAGES,
  STAGE_DESCRIPTIONS,
  STAGE_LABELS,
  type PipelineStage,
} from "@/lib/pipeline/types";

type PipelineState = {
  status: string | null;
  currentStage: string | null;
  stagesCompleted: string[];
  errorMessage: string | null;
} | null;

const STAGE_ICONS: Record<PipelineStage, string> = {
  enrich: "📡",
  entities: "🏷️",
  relationships: "🔗",
  ai: "🤖",
  seo: "📈",
  media: "🖼️",
  publish: "🚀",
};

export function PipelinePanel({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [state, setState] = useState<PipelineState>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let mounted = true;
    async function poll() {
      const status = await getPipelineStatus({ listingId });
      if (mounted) {
        setState(status);
        setLoading(false);
      }
    }
    poll();
    const interval = setInterval(() => {
      if (state?.status === "running") poll();
    }, 2000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId, state?.status]);

  function runPipeline() {
    startTransition(async () => {
      setMessage(null);
      const result = await triggerPipeline({ listingId });
      if (result.ok) {
        setMessage({ kind: "ok", text: "Pipeline completed successfully!" });
        router.refresh();
      } else {
        setMessage({ kind: "error", text: result.error ?? "Pipeline failed." });
      }
      // Refresh status
      const status = await getPipelineStatus({ listingId });
      setState(status);
    });
  }

  function resumePipeline(from: PipelineStage) {
    startTransition(async () => {
      setMessage(null);
      const result = await triggerPipeline({ listingId, resumeFrom: from });
      if (result.ok) {
        setMessage({ kind: "ok", text: `Pipeline resumed from "${from}" and completed!` });
        router.refresh();
      } else {
        setMessage({ kind: "error", text: result.error ?? "Pipeline failed." });
      }
      const status = await getPipelineStatus({ listingId });
      setState(status);
    });
  }

  if (loading) {
    return (
      <section className="card p-5">
        <h2 className="font-semibold">Enrichment Pipeline</h2>
        <p className="mt-2 text-sm text-stone-500">Loading pipeline status…</p>
      </section>
    );
  }

  const completedSet = new Set(state?.stagesCompleted ?? []);
  const isRunning = state?.status === "running";
  const hasFailed = state?.status === "failed";
  const isDone = state?.status === "completed";
  const failedStage = PIPELINE_STAGES.find((s) => !completedSet.has(s));

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Enrichment Pipeline</h2>
          <p className="mt-0.5 text-xs text-stone-500">
            7-stage pipeline — generates content in <strong>ALL enabled languages</strong> (EN + DE):
            knowledge → entities → relationships → AI content → SEO → media → publish
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isDone && (
            <span className="badge bg-emerald-100 text-emerald-800">✓ Completed</span>
          )}
          {isRunning && (
            <span className="badge bg-sky-100 text-sky-800 animate-pulse">Running…</span>
          )}
          {hasFailed && (
            <span className="badge bg-red-100 text-red-800">Failed at {state?.currentStage}</span>
          )}
          {!state && (
            <span className="badge bg-stone-100 text-stone-600">Not started</span>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="flex items-center gap-1">
          {PIPELINE_STAGES.map((stage, i) => {
            const isCompleted = completedSet.has(stage);
            const isCurrent = state?.currentStage === stage && isRunning;
            const isFailed = hasFailed && state?.currentStage === stage;
            return (
              <div key={stage} className="flex flex-1 items-center">
                <div
                  className={`
                    flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-all
                    ${isCompleted ? "bg-emerald-500 text-white" : ""}
                    ${isCurrent ? "bg-brand-600 text-white ring-4 ring-brand-200" : ""}
                    ${isFailed ? "bg-red-500 text-white" : ""}
                    ${!isCompleted && !isCurrent && !isFailed ? "bg-stone-200 text-stone-500" : ""}
                  `}
                  title={STAGE_LABELS[stage]}
                >
                  {isCompleted ? "✓" : isFailed ? "✕" : STAGE_ICONS[stage]}
                </div>
                {i < PIPELINE_STAGES.length - 1 && (
                  <div
                    className={`h-1 flex-1 rounded ${isCompleted ? "bg-emerald-400" : "bg-stone-200"}`}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-stone-400">
          {PIPELINE_STAGES.map((stage) => (
            <span key={stage} className="w-9 text-center leading-tight">
              {stage}
            </span>
          ))}
        </div>
      </div>

      {/* Stage details */}
      <div className="mt-4 space-y-1.5">
        {PIPELINE_STAGES.map((stage) => {
          const isCompleted = completedSet.has(stage);
          const isCurrent = state?.currentStage === stage && isRunning;
          const isFailed = hasFailed && state?.currentStage === stage;
          return (
            <div
              key={stage}
              className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${
                isFailed ? "bg-red-50" : isCurrent ? "bg-brand-50" : isCompleted ? "bg-emerald-50/50" : ""
              }`}
            >
              <span className="w-5 shrink-0 text-center">
                {isCompleted ? "✅" : isFailed ? "❌" : isCurrent ? "⏳" : "⬜"}
              </span>
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${!isCompleted && !isCurrent && !isFailed ? "text-stone-400" : ""}`}>
                  {STAGE_LABELS[stage]}
                </p>
                <p className="truncate text-xs text-stone-500">{STAGE_DESCRIPTIONS[stage]}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Error message */}
      {state?.errorMessage && (
        <div className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
          <p className="font-medium">Error: {state.errorMessage}</p>
          {failedStage && (
            <button
              type="button"
              className="mt-2 text-xs font-semibold text-red-700 underline"
              disabled={pending}
              onClick={() => resumePipeline(failedStage)}
            >
              Retry from "{failedStage}" →
            </button>
          )}
        </div>
      )}

      {message && (
        <p
          role="status"
          className={`mt-3 rounded-lg px-3.5 py-2.5 text-sm ${
            message.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* Action buttons */}
      <div className="mt-4 flex gap-2">
        {!isRunning && (
          <button
            type="button"
            onClick={runPipeline}
            disabled={pending}
            className="btn-primary flex-1 text-sm"
          >
            {pending
              ? "Running pipeline…"
              : isDone
                ? "Re-run full pipeline"
                : hasFailed
                  ? `Resume from "${state?.currentStage}"`
                  : "Run enrichment pipeline"}
          </button>
        )}
        {isDone && (
          <button
            type="button"
            onClick={() => resumePipeline("ai")}
            disabled={pending}
            className="btn-secondary text-sm"
          >
            Re-generate AI content only
          </button>
        )}
      </div>

      {/* How it works */}
      <details className="mt-4">
        <summary className="cursor-pointer text-xs text-stone-500 hover:text-stone-700">
          How the pipeline works
        </summary>
        <div className="mt-2 space-y-1.5 text-xs text-stone-600">
          <p><strong>1. Enrich:</strong> Collects all listing data into a knowledge snapshot</p>
          <p><strong>2. Entities:</strong> Extracts services, amenities, and topics as searchable entities</p>
          <p><strong>3. Relationships:</strong> Links entities to categories and finds related listings</p>
          <p><strong>4. AI:</strong> Generates rich content (300-500 word description, highlights, FAQ, review summary) in ALL enabled languages</p>
          <p><strong>5. SEO:</strong> Creates title, meta description, keywords, and calculates E-E-A-T score per language</p>
          <p><strong>6. Media:</strong> Validates cover image and media assets</p>
          <p><strong>7. Publish:</strong> Safety guard (content ≥ 100 chars) → publishes listing + AI content</p>
        </div>
      </details>
    </section>
  );
}
