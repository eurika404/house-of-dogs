"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { triggerPipelineAllDrafts } from "@/lib/actions/pipeline";

export function BulkPipelineButton({ draftCount }: { draftCount: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function run() {
    if (!confirm(`Run the enrichment pipeline for ${draftCount} draft listing(s)?\n\nThis will generate AI content in ALL enabled languages (EN + DE) for each listing.`)) {
      return;
    }
    startTransition(async () => {
      const result = await triggerPipelineAllDrafts({});
      if (result.ok) {
        setMessage(`Pipeline started for ${result.started} listings — generating content in all languages. Monitor progress in each listing's editor.`);
        router.refresh();
      } else {
        setMessage(result.error ?? "Failed to start pipeline.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={run}
        disabled={pending || draftCount === 0}
        className="btn-primary text-sm"
        title="Run enrichment pipeline for all draft listings"
      >
        {pending ? "Starting pipelines…" : `🚀 Enrich All Drafts (${draftCount})`}
      </button>
      {message && (
        <p
          role="status"
          className="mt-2 rounded-lg bg-brand-50 px-3.5 py-2.5 text-xs text-brand-900"
        >
          {message}
        </p>
      )}
    </>
  );
}
