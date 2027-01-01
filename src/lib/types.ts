export type SummaryStatus = 'draft' | 'sent' | 'approved' | 'revision';
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'normal';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type TransactionType = 'income' | 'expense' | 'pending';

export interface SummaryMessage {
  id: string;
  summary_id: string;
  sender: 'owner' | 'client';
  message: string;
  created_at?: string;
}

export interface ClientSummary {
  id: string;
  title: string;
  client_name: string;
  share_token: string;
  scope: string;
  total_amount: number;
  due_date: string | null;
  terms: string;
  status: SummaryStatus;
  expires_at?: string | null;
  created_at?: string;
  messages?: SummaryMessage[];
}

export interface PlannerTask {
  id: string;
  summary_id?: string | null;
  title: string;
  day_slot: string | null;
  due_at?: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  created_at?: string;
}

export interface Transaction {
  id: string;
  summary_id?: string | null;
  file_id?: string | null;
  date: string;
  type: TransactionType;
  amount: number;
  description: string;
}

export interface UploadedFileRecord {
  id: string;
  filename: string;
  created_at?: string;
}

export interface DashboardResponse {
  urgent_tasks_count: number;
  pending_deals_count: number;
  pending_deals_amount: number;
  monthly_income: number;
  income_change_pct: number;
  recent_summaries: ClientSummary[];
  upcoming_tasks: PlannerTask[];
}

export interface AnalyticsResponse {
  income: number;
  pending: number;
  expense: number;
  profit: number;
  monthly: { month: string; income: number; expense: number }[];
  ai_summary: string;
  transactions: Transaction[];
  uploaded_files: UploadedFileRecord[];
}
