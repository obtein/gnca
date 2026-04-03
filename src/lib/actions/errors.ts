"use server";

import { createClient } from "@/lib/supabase/server";
import type { PaginatedResponse, ErrorLog } from "@/lib/types";

export async function getErrorLogsPaginated(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<ErrorLog>> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("error_logs")
    .select("*", { count: "exact", head: true });
  const total = count ?? 0;

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from("error_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .range(from, to);
  if (error) throw error;

  return {
    data: data ?? [],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getErrorStats(): Promise<{
  total: number;
  last24h: number;
  topErrors: { error_type: string; count: number }[];
}> {
  const supabase = await createClient();

  const [totalRes, recentRes] = await Promise.all([
    supabase.from("error_logs").select("*", { count: "exact", head: true }),
    supabase
      .from("error_logs")
      .select("*", { count: "exact", head: true })
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()),
  ]);

  // Get recent errors to compute top error types client-side
  const { data: recentErrors } = await supabase
    .from("error_logs")
    .select("error_type")
    .order("created_at", { ascending: false })
    .limit(200);

  const errorCounts = new Map<string, number>();
  for (const e of recentErrors ?? []) {
    errorCounts.set(e.error_type, (errorCounts.get(e.error_type) ?? 0) + 1);
  }
  const topErrors = Array.from(errorCounts.entries())
    .map(([error_type, count]) => ({ error_type, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    total: totalRes.count ?? 0,
    last24h: recentRes.count ?? 0,
    topErrors,
  };
}
