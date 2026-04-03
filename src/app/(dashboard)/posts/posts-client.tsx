"use client";

import { useState, useTransition } from "react";
import type { PaginatedResponse, Post, PostStatus } from "@/lib/types";
import { PostStatusBadge } from "@/components/status-badge";
import { Pagination } from "@/components/pagination";
import { formatDate } from "@/lib/utils";
import { updatePostStatus, updatePost, deletePost, getPostsPaginated } from "@/lib/actions/posts";
import { Check, X, Trash2, Edit2, Save, Image } from "lucide-react";

const statusFilters: { label: string; value: PostStatus | "all" }[] = [
  { label: "Tumu", value: "all" },
  { label: "Bekleyen", value: "pending" },
  { label: "Onaylanan", value: "approved" },
  { label: "Yayinda", value: "published" },
  { label: "Reddedilen", value: "rejected" },
];

export function PostsClient({ initialData }: { initialData: PaginatedResponse<Post> }) {
  const [filter, setFilter] = useState<PostStatus | "all">("all");
  const [page, setPage] = useState(initialData.page);
  const [data, setData] = useState(initialData);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editHashtags, setEditHashtags] = useState("");
  const [isPending, startTransition] = useTransition();

  function fetchPage(newPage: number, newFilter?: PostStatus | "all") {
    const statusFilter = newFilter ?? filter;
    startTransition(async () => {
      const result = await getPostsPaginated(
        newPage,
        20,
        statusFilter === "all" ? undefined : statusFilter,
      );
      setData(result);
      setPage(newPage);
    });
  }

  function handleFilterChange(value: PostStatus | "all") {
    setFilter(value);
    fetchPage(1, value);
  }

  function startEdit(post: Post) {
    setEditingId(post.id);
    setEditCaption(post.caption);
    setEditHashtags(post.hashtags || "");
  }

  function handleSaveEdit(id: string) {
    startTransition(async () => {
      await updatePost(id, { caption: editCaption, hashtags: editHashtags });
      setEditingId(null);
      fetchPage(page);
    });
  }

  function handleStatusChange(id: string, status: PostStatus) {
    startTransition(async () => {
      await updatePostStatus(id, status);
      fetchPage(page);
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Bu icerigi silmek istediginize emin misiniz?")) return;
    startTransition(async () => {
      await deletePost(id);
      fetchPage(page);
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Icerik Kuyrugu</h1>
        <p className="text-zinc-400 text-sm mt-1">
          Toplam {data.total} icerik
        </p>
      </div>

      <div className="flex gap-2">
        {statusFilters.map((sf) => (
          <button
            key={sf.value}
            onClick={() => handleFilterChange(sf.value)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
              filter === sf.value
                ? "bg-blue-600 text-white"
                : "bg-zinc-800 text-zinc-400 hover:text-white"
            }`}
          >
            {sf.label}
          </button>
        ))}
      </div>

      {data.data.length === 0 ? (
        <p className="text-zinc-500 text-sm">Icerik bulunamadi.</p>
      ) : (
        <div className="space-y-4">
          {data.data.map((post) => (
            <div
              key={post.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-white truncate">
                      {post.title}
                    </h3>
                    <PostStatusBadge status={post.status} />
                  </div>

                  {editingId === post.id ? (
                    <div className="space-y-3">
                      <textarea
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm resize-none"
                        rows={4}
                      />
                      <input
                        value={editHashtags}
                        onChange={(e) => setEditHashtags(e.target.value)}
                        className="w-full px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-sm"
                        placeholder="Hashtag'ler"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveEdit(post.id)}
                          disabled={isPending}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg"
                        >
                          <Save className="w-3.5 h-3.5" /> Kaydet
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 bg-zinc-700 hover:bg-zinc-600 text-white text-sm rounded-lg"
                        >
                          Iptal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-zinc-400 text-sm line-clamp-3">
                        {post.caption}
                      </p>
                      {post.hashtags && (
                        <p className="text-blue-400 text-xs mt-2">
                          {post.hashtags}
                        </p>
                      )}
                    </>
                  )}

                  <p className="text-zinc-600 text-xs mt-3">
                    {formatDate(post.created_at)}
                    {post.news_count && ` - ${post.news_count} haber`}
                  </p>
                </div>

                {post.image_url && (
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
                    <img
                      src={post.image_url}
                      alt={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {!post.image_url && (
                  <div className="w-24 h-24 rounded-lg flex-shrink-0 bg-zinc-800 flex items-center justify-center">
                    <Image className="w-8 h-8 text-zinc-600" />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-zinc-800">
                {post.status === "pending" && (
                  <>
                    <button
                      onClick={() => handleStatusChange(post.id, "approved")}
                      disabled={isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600/10 text-green-400 hover:bg-green-600/20 text-sm rounded-lg transition-colors"
                    >
                      <Check className="w-3.5 h-3.5" /> Onayla
                    </button>
                    <button
                      onClick={() => handleStatusChange(post.id, "rejected")}
                      disabled={isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/10 text-red-400 hover:bg-red-600/20 text-sm rounded-lg transition-colors"
                    >
                      <X className="w-3.5 h-3.5" /> Reddet
                    </button>
                  </>
                )}
                {editingId !== post.id && (
                  <button
                    onClick={() => startEdit(post)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 text-zinc-400 hover:text-white text-sm rounded-lg transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> Duzenle
                  </button>
                )}
                <button
                  onClick={() => handleDelete(post.id)}
                  disabled={isPending}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 text-zinc-400 hover:text-red-400 text-sm rounded-lg transition-colors ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Sil
                </button>
              </div>
            </div>
          ))}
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
