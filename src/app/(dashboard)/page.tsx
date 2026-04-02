import { getDashboardStats } from "@/lib/actions/posts";
import { getPipelineRuns, triggerPipeline } from "@/lib/actions/pipeline";
import { StatCard } from "@/components/stat-card";
import { RunStatusBadge } from "@/components/status-badge";
import { formatDate, formatDuration } from "@/lib/utils";
import {
  FileText,
  Clock,
  CheckCircle,
  Globe,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { TriggerButton } from "./trigger-button";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, runs] = await Promise.all([
    getDashboardStats(),
    getPipelineRuns(10),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Pipeline durumu ve icerik ozeti
          </p>
        </div>
        <TriggerButton />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard title="Toplam" value={stats.total} icon={FileText} />
        <StatCard title="Bekleyen" value={stats.pending} icon={Clock} />
        <StatCard title="Onaylanan" value={stats.approved} icon={CheckCircle} />
        <StatCard title="Yayinda" value={stats.published} icon={Globe} />
        <StatCard title="Reddedilen" value={stats.rejected} icon={XCircle} />
        <StatCard title="Basarisiz" value={stats.failed} icon={AlertTriangle} />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-4">Son Pipeline Calismalari</h2>
        {runs.length === 0 ? (
          <p className="text-zinc-500 text-sm">Henuz pipeline calismasi yok.</p>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="text-left p-4 font-medium">Durum</th>
                  <th className="text-left p-4 font-medium">Tetikleyici</th>
                  <th className="text-left p-4 font-medium">Sure</th>
                  <th className="text-left p-4 font-medium">Baslangic</th>
                  <th className="text-left p-4 font-medium">Hata</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr
                    key={run.id}
                    className="border-b border-zinc-800/50 last:border-0"
                  >
                    <td className="p-4">
                      <RunStatusBadge status={run.status} />
                    </td>
                    <td className="p-4 text-zinc-300">{run.trigger_type}</td>
                    <td className="p-4 text-zinc-300">
                      {formatDuration(run.duration_ms)}
                    </td>
                    <td className="p-4 text-zinc-400">
                      {formatDate(run.started_at)}
                    </td>
                    <td className="p-4 text-red-400 text-xs max-w-xs truncate">
                      {run.error_message || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
