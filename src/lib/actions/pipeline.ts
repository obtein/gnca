"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { PaginatedResponse, PipelineRun } from "@/lib/types";

export async function getPipelineRuns(limit = 50): Promise<PipelineRun[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pipeline_runs")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getPipelineRunsPaginated(
  page = 1,
  pageSize = 20,
): Promise<PaginatedResponse<PipelineRun>> {
  const supabase = await createClient();
  const { count } = await supabase
    .from("pipeline_runs")
    .select("*", { count: "exact", head: true });
  const total = count ?? 0;

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from("pipeline_runs")
    .select("*")
    .order("started_at", { ascending: false })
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

export async function triggerPipeline(): Promise<{ success: boolean; error?: string }> {
  try {
    const apiUrl = process.env.PIPELINE_API_URL;
    if (!apiUrl) {
      return { success: false, error: "PIPELINE_API_URL ortam degiskeni tanimli degil" };
    }
    const res = await fetch(`${apiUrl}/api/pipeline/trigger`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trigger_type: "manual" }),
    });
    if (!res.ok) {
      return { success: false, error: `Pipeline API yanit verdi: ${res.status}` };
    }
    revalidatePath("/pipeline");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Bilinmeyen hata" };
  }
}
