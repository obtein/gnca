import { cn } from "@/lib/utils";

const TEMPLATE_LABELS: Record<string, string> = {
  breaking_news: "Son Dakika",
  analysis: "Analiz",
  weekly_summary: "Haftalik Ozet",
  product_launch: "Urun Lansmani",
  research: "Arastirma",
  default: "Standart",
};

const TEMPLATE_COLORS: Record<string, string> = {
  breaking_news: "bg-red-500",
  analysis: "bg-indigo-500",
  weekly_summary: "bg-green-500",
  product_launch: "bg-amber-500",
  research: "bg-purple-500",
  default: "bg-sky-500",
};

export function TemplateDistribution({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maxVal = Math.max(...entries.map(([, v]) => v), 1);

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3">
      <h3 className="text-sm font-semibold text-zinc-300">Sablon Dagilimi</h3>
      {entries.map(([key, count]) => (
        <div key={key} className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-zinc-400">{TEMPLATE_LABELS[key] || key}</span>
            <span className="text-zinc-300 font-medium">{count}</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all", TEMPLATE_COLORS[key] || "bg-zinc-500")}
              style={{ width: `${(count / maxVal) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
