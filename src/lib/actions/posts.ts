"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { DashboardStats, EnhancedDashboardStats, PaginatedResponse, Post, PostStatus } from "@/lib/types";

export async function getPosts(status?: PostStatus): Promise<Post[]> {
  const supabase = await createClient();
  let query = supabase.from("posts").select("*").order("created_at", { ascending: false });
  if (status) {
    query = query.eq("status", status);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getPostsPaginated(
  page = 1,
  pageSize = 20,
  status?: PostStatus,
): Promise<PaginatedResponse<Post>> {
  const supabase = await createClient();

  let countQuery = supabase.from("posts").select("*", { count: "exact", head: true });
  if (status) countQuery = countQuery.eq("status", status);
  const { count } = await countQuery;
  const total = count ?? 0;

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  let dataQuery = supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false })
    .range(from, to);
  if (status) dataQuery = dataQuery.eq("status", status);
  const { data, error } = await dataQuery;
  if (error) throw error;

  return {
    data: data ?? [],
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export async function getPost(id: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const statuses = ["pending", "approved", "published", "rejected", "failed"] as const;
  const [totalResult, ...statusResults] = await Promise.all([
    supabase.from("posts").select("*", { count: "exact", head: true }),
    ...statuses.map((s) =>
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("status", s),
    ),
  ]);
  return {
    total: totalResult.count ?? 0,
    pending: statusResults[0].count ?? 0,
    approved: statusResults[1].count ?? 0,
    published: statusResults[2].count ?? 0,
    rejected: statusResults[3].count ?? 0,
    failed: statusResults[4].count ?? 0,
  };
}

export async function getEnhancedDashboardStats(): Promise<EnhancedDashboardStats> {
  const supabase = await createClient();

  // Parallel queries: counts + minimal column fetches for aggregation
  const statuses = ["pending", "approved", "published", "rejected", "failed"] as const;
  const [
    totalResult,
    ...statusResults
  ] = await Promise.all([
    supabase.from("posts").select("*", { count: "exact", head: true }),
    ...statuses.map((s) =>
      supabase.from("posts").select("*", { count: "exact", head: true }).eq("status", s),
    ),
  ]);

  const base: DashboardStats = {
    total: totalResult.count ?? 0,
    pending: statusResults[0].count ?? 0,
    approved: statusResults[1].count ?? 0,
    published: statusResults[2].count ?? 0,
    rejected: statusResults[3].count ?? 0,
    failed: statusResults[4].count ?? 0,
  };

  // Fetch only columns needed for aggregation (lightweight)
  const [templateData, scoreData, runsData] = await Promise.all([
    supabase.from("posts").select("template_type"),
    supabase.from("posts").select("editor_score, news_count").not("editor_score", "is", null),
    supabase.from("pipeline_runs").select("status"),
  ]);

  const templateDistribution: Record<string, number> = {};
  for (const p of templateData.data ?? []) {
    const t = p.template_type || "default";
    templateDistribution[t] = (templateDistribution[t] || 0) + 1;
  }

  const scores = (scoreData.data ?? []).map((p) => p.editor_score).filter((s): s is number => s != null);
  const avgEditorScore =
    scores.length > 0
      ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
      : null;

  const newsCounts = (scoreData.data ?? []).map((p) => p.news_count).filter((n): n is number => n != null);
  const avgNewsCount =
    newsCounts.length > 0
      ? Math.round((newsCounts.reduce((a, b) => a + b, 0) / newsCounts.length) * 10) / 10
      : null;

  const allRuns = runsData.data ?? [];
  const totalRuns = allRuns.length;
  const successRuns = allRuns.filter((r) => r.status === "success").length;
  const pipelineSuccessRate =
    totalRuns > 0 ? Math.round((successRuns / totalRuns) * 100) : null;

  return {
    ...base,
    templateDistribution,
    avgEditorScore,
    pipelineSuccessRate,
    totalPipelineRuns: totalRuns,
    avgNewsCount,
  };
}

export async function updatePostStatus(id: string, status: PostStatus) {
  const supabase = await createClient();
  const updates: Record<string, string> = { status };
  const now = new Date().toISOString();
  if (status === "approved") updates.approved_at = now;
  if (status === "rejected") updates.rejected_at = now;
  if (status === "published") updates.published_at = now;

  const { error } = await supabase.from("posts").update(updates).eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
  revalidatePath("/");
}

export async function updatePost(id: string, data: { caption?: string; hashtags?: string; image_prompt?: string }) {
  const supabase = await createClient();
  const { error } = await supabase.from("posts").update(data).eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
}

export async function deletePost(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/posts");
  revalidatePath("/");
}
