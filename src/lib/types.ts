export type PostStatus = "pending" | "approved" | "rejected" | "published" | "failed";
export type TriggerType = "scheduled" | "manual" | "api";
export type RunStatus = "running" | "success" | "failed";

export interface Post {
  id: string;
  title: string;
  caption: string;
  image_url: string | null;
  image_prompt: string | null;
  hashtags: string | null;
  news_summary: string | null;
  news_count: number | null;
  status: PostStatus;
  instagram_post_id: string | null;
  created_at: string;
  approved_at: string | null;
  published_at: string | null;
  rejected_at: string | null;
}

export interface RssSource {
  id: string;
  name: string;
  url: string;
  is_active: boolean;
  last_fetched_at: string | null;
  created_at: string;
}

export interface Setting {
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
}

export interface PipelineRun {
  id: string;
  trigger_type: TriggerType;
  status: RunStatus;
  post_id: string | null;
  error_message: string | null;
  duration_ms: number | null;
  started_at: string;
  finished_at: string | null;
}

export interface DashboardStats {
  total: number;
  pending: number;
  approved: number;
  published: number;
  rejected: number;
  failed: number;
}
