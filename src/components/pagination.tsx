"use client";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="px-3 py-1.5 text-sm bg-zinc-800 text-zinc-400 rounded-lg disabled:opacity-30 hover:text-white transition-colors"
      >
        Onceki
      </button>
      <span className="text-sm text-zinc-400">
        {page} / {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="px-3 py-1.5 text-sm bg-zinc-800 text-zinc-400 rounded-lg disabled:opacity-30 hover:text-white transition-colors"
      >
        Sonraki
      </button>
    </div>
  );
}
