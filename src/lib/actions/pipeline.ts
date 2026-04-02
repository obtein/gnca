"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { PipelineRun } from "@/lib/types";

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

export async function triggerPipeline(): Promise<{ success: boolean; error?: string }> {
  try {
    const webhookUrl = process.env.N8N_WEBHOOK_URL;
    if (!webhookUrl) {
      return { success: false, error: "N8N_WEBHOOK_URL ortam degiskeni tanimli degil" };
    }
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trigger: "admin-panel", timestamp: new Date().toISOString() }),
    });
    if (!res.ok) {
      return { success: false, error: `n8n yanit verdi: ${res.status}` };
    }
    revalidatePath("/pipeline");
    revalidatePath("/");
    return { success: true };
  } catch (e) {
    return { success: false, error: e instanceof Error ? e.message : "Bilinmeyen hata" };
  }
}
