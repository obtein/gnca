"use client";

import { useState, useTransition } from "react";
import type { PaginatedResponse, ErrorLog } from "@/lib/types";
import { Pagination } from "@/components/pagination";
import { formatDate } from "@/lib/utils";
import { getErrorLogsPaginated } from "@/lib/actions/errors";

export function ErrorsClient({
  initialData,
}: {
  initialData: PaginatedResponse<ErrorLog>;
}) {
  const [data, setData] = useState(initialData);
  const [page, setPage] = useState(initialData.page);
  const [isPending, startTransition] = useTransition();

  function fetchPage(newPage: number) {
    startTransition(async () => {
      const result = await getErrorLogsPaginated(newPage, 20);
      setData(result);
      setPage(newPage);
    });
  }

  return (
    <div className="space-y-4">
      {data.data.length === 0 ? (
        <p className="text-zinc-500 text-sm">Hata kaydi bulunamadi.</p>
      ) : (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="text-left p-4 font-medium">Tarih</th>
                <th className="text-left p-4 font-medium">Tip</th>
                <th className="text-left p-4 font-medium">Mesaj</th>
                <th className="text-left p-4 font-medium">Adim</th>
              </tr>
            </thead>
            <tbody className={isPending ? "opacity-50" : ""}>
              {data.data.map((err) => (
                <tr
                  key={err.id}
                  className="border-b border-zinc-800/50 last:border-0"
                >
                  <td className="p-4 text-zinc-400 whitespace-nowrap">
                    {formatDate(err.created_at)}
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 bg-red-600/10 text-red-400 text-xs rounded-md font-mono">
                      {err.error_type}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-300 max-w-md">
                    <details className="cursor-pointer">
                      <summary className="truncate text-xs">
                        {err.error_message.slice(0, 100)}
                      </summary>
                      <div className="mt-2 space-y-2">
                        <p className="text-xs text-zinc-400 whitespace-pre-wrap">
                          {err.error_message}
                        </p>
                        {err.stack_trace && (
                          <pre className="text-[10px] text-zinc-500 bg-zinc-800 p-2 rounded overflow-x-auto max-h-40">
                            {err.stack_trace}
                          </pre>
                        )}
                      </div>
                    </details>
                  </td>
                  <td className="p-4 text-zinc-500 text-xs">
                    {err.step_name || "-"}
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
