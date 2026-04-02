"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Setting } from "@/lib/types";

export async function getSettings(): Promise<Setting[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .order("key", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function updateSetting(key: string, value: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("settings")
    .update({ value, updated_at: new Date().toISOString() })
    .eq("key", key);
  if (error) return { error: error.message };
  revalidatePath("/settings");
}

export async function updateSettings(settings: { key: string; value: string }[]) {
  const supabase = await createClient();
  for (const s of settings) {
    const { error } = await supabase
      .from("settings")
      .update({ value: s.value, updated_at: new Date().toISOString() })
      .eq("key", s.key);
    if (error) return { error: error.message };
  }
  revalidatePath("/settings");
}
