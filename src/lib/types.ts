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
  template_type: string | null;
  editor_score: number | null;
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

// Pipeline step monitoring
export type StepStatus = "pending" | "running" | "completed" | "failed";

export interface PipelineStep {
  step: number;
  name: string;
  status: StepStatus;
  duration_ms?: number;
  detail?: string;
}

export interface PipelineProgress {
  active: boolean;
  job_id: string | null;
  status: "running" | "completed" | "failed" | "unknown";
  current_step: number;
  steps: PipelineStep[];
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Error tracking
export interface ErrorLog {
  id: string;
  pipeline_run_id: string | null;
  step_name: string | null;
  error_type: string;
  error_message: string;
  stack_trace: string | null;
  context: Record<string, unknown>;
  created_at: string;
}

// Enhanced dashboard metrics
export interface EnhancedDashboardStats extends DashboardStats {
  templateDistribution: Record<string, number>;
  avgEditorScore: number | null;
  pipelineSuccessRate: number | null;
  totalPipelineRuns: number;
  avgNewsCount: number | null;
}
