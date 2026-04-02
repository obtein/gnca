"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { DashboardStats, Post, PostStatus } from "@/lib/types";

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

export async function getPost(id: string): Promise<Post | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("*").eq("id", id).single();
  if (error) return null;
  return data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").select("status");
  if (error) throw error;
  const posts = data ?? [];
  return {
    total: posts.length,
    pending: posts.filter((p) => p.status === "pending").length,
    approved: posts.filter((p) => p.status === "approved").length,
    published: posts.filter((p) => p.status === "published").length,
    rejected: posts.filter((p) => p.status === "rejected").length,
    failed: posts.filter((p) => p.status === "failed").length,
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
