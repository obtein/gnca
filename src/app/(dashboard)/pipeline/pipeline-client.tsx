"use client";

import { useState, useTransition } from "react";
import type { PaginatedResponse, PipelineRun } from "@/lib/types";
import { RunStatusBadge } from "@/components/status-badge";
import { Pagination } from "@/components/pagination";
import { formatDate, formatDuration } from "@/lib/utils";
import { getPipelineRunsPaginated } from "@/lib/actions/pipeline";

export function PipelineRunsClient({
  initialData,
}: {
  initialData: PaginatedResponse<PipelineRun>;
}) {
  const [data, setData] = useState(initialData);
  const [page, setPage] = useState(initialData.page);
  const [isPending, startTransition] = useTransition();

  function fetchPage(newPage: number) {
    startTransition(async () => {
      const result = await getPipelineRunsPaginated(newPage, 20);
      setData(result);
      setPage(newPage);
    });
  }

  return (
    <div className="space-y-4">
      <p className="text-zinc-400 text-sm">
        Toplam {data.total} calisma kaydi
      </p>

      {data.data.length === 0 ? (
        <p className="text-zinc-500 text-sm">Henuz calisma kaydi yok.</p>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="text-left p-4 font-medium">Durum</th>
                <th className="text-left p-4 font-medium">Tetikleyici</th>
                <th className="text-left p-4 font-medium">Sure</th>
                <th className="text-left p-4 font-medium">Baslangic</th>
                <th className="text-left p-4 font-medium">Bitis</th>
                <th className="text-left p-4 font-medium">Hata</th>
              </tr>
            </thead>
            <tbody className={isPending ? "opacity-50" : ""}>
              {data.data.map((run) => (
                <tr
                  key={run.id}
                  className="border-b border-zinc-800/50 last:border-0"
                >
                  <td className="p-4">
                    <RunStatusBadge status={run.status} />
                  </td>
                  <td className="p-4 text-zinc-300 capitalize">
                    {run.trigger_type}
                  </td>
                  <td className="p-4 text-zinc-300">
                    {formatDuration(run.duration_ms)}
                  </td>
                  <td className="p-4 text-zinc-400">
                    {formatDate(run.started_at)}
                  </td>
                  <td className="p-4 text-zinc-400">
                    {formatDate(run.finished_at)}
                  </td>
                  <td className="p-4">
                    {run.error_message ? (
                      <details className="cursor-pointer">
                        <summary className="text-red-400 text-xs">
                          Hata detayi
                        </summary>
                        <p className="text-red-400/80 text-xs mt-1 whitespace-pre-wrap">
                          {run.error_message}
                        </p>
                      </details>
                    ) : (
                      <span className="text-zinc-600">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        onPageChange={(p) => fetchPage(p)}
      />
    </div>
  );
}
