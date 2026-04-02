"use client";

import { useState, useTransition } from "react";
import type { RssSource } from "@/lib/types";
import { createRssSource, toggleRssSource, deleteRssSource } from "@/lib/actions/rss";
import { formatDate } from "@/lib/utils";
import { Plus, Trash2, Rss } from "lucide-react";

export function RssClient({ initialSources }: { initialSources: RssSource[] }) {
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleCreate(formData: FormData) {
    setError(null);
    const result = await createRssSource(formData);
    if (result?.error) {
      setError(result.error);
    } else {
      setShowForm(false);
    }
  }

  function handleToggle(id: string, current: boolean) {
    startTransition(() => toggleRssSource(id, !current));
  }

  function handleDelete(id: string) {
    if (!confirm("Bu kaynagi silmek istediginize emin misiniz?")) return;
    startTransition(() => deleteRssSource(id));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">RSS Kaynaklar</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Haber kaynaklarini yonetin ({initialSources.length})
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Yeni Kaynak
        </button>
      </div>

      {showForm && (
        <form
          action={handleCreate}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Kaynak Adi</label>
              <input
                name="name"
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="TechCrunch AI"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">RSS URL</label>
              <input
                name="url"
                type="url"
                required
                className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com/feed.xml"
              />
            </div>
          </div>
          {error && (
            <p className="text-sm text-red-400 bg-red-400/10 px-3 py-2 rounded-lg">{error}</p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg"
            >
              Ekle
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 bg-zinc-700 hover:bg-zinc-600 text-white text-sm rounded-lg"
            >
              Iptal
            </button>
          </div>
        </form>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="text-left p-4 font-medium">Kaynak</th>
              <th className="text-left p-4 font-medium">URL</th>
              <th className="text-left p-4 font-medium">Aktif</th>
              <th className="text-left p-4 font-medium">Son Cekme</th>
              <th className="text-right p-4 font-medium">Islem</th>
            </tr>
          </thead>
          <tbody>
            {initialSources.map((source) => (
              <tr key={source.id} className="border-b border-zinc-800/50 last:border-0">
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Rss className="w-4 h-4 text-orange-400" />
                    <span className="text-white font-medium">{source.name}</span>
                  </div>
                </td>
                <td className="p-4 text-zinc-400 text-xs max-w-xs truncate">
                  {source.url}
                </td>
                <td className="p-4">
                  <button
                    onClick={() => handleToggle(source.id, source.is_active)}
                    disabled={isPending}
                    className={`relative w-10 h-5 rounded-full transition-colors ${
                      source.is_active ? "bg-green-600" : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                        source.is_active ? "translate-x-5" : ""
                      }`}
                    />
                  </button>
                </td>
                <td className="p-4 text-zinc-400 text-xs">
                  {formatDate(source.last_fetched_at)}
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(source.id)}
                    disabled={isPending}
                    className="p-2 text-zinc-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
