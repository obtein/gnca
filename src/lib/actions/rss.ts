"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { RssSource } from "@/lib/types";

export async function getRssSources(): Promise<RssSource[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rss_sources")
    .select("*")
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function createRssSource(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("rss_sources").insert({
    name: formData.get("name") as string,
    url: formData.get("url") as string,
  });
  if (error) return { error: error.message };
  revalidatePath("/rss");
}

export async function toggleRssSource(id: string, is_active: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("rss_sources")
    .update({ is_active })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/rss");
}

export async function deleteRssSource(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("rss_sources").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/rss");
}
