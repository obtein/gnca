import { getErrorStats } from "@/lib/actions/errors";
import { ErrorsClient } from "./errors-client";
import { getErrorLogsPaginated } from "@/lib/actions/errors";

export const dynamic = "force-dynamic";

export default async function ErrorsPage() {
  const [stats, data] = await Promise.all([
    getErrorStats(),
    getErrorLogsPaginated(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Hata Kayitlari</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Pipeline hata izleme ve analiz
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <p className="text-zinc-400 text-xs font-medium">Toplam Hata</p>
          <p className="text-2xl font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <p className="text-zinc-400 text-xs font-medium">Son 24 Saat</p>
          <p className="text-2xl font-bold text-red-400 mt-1">{stats.last24h}</p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <p className="text-zinc-400 text-xs font-medium">En Sik Hatalar</p>
          <div className="mt-2 space-y-1">
            {stats.topErrors.length === 0 ? (
              <p className="text-zinc-500 text-xs">Hata yok</p>
            ) : (
              stats.topErrors.slice(0, 3).map((e) => (
                <div key={e.error_type} className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 truncate">{e.error_type}</span>
                  <span className="text-zinc-500 ml-2">{e.count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <ErrorsClient initialData={data} />
    </div>
  );
}
