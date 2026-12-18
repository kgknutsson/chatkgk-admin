/** KGK additions: replies of the kgk-admin-api sidecar (see chatkgk/kgk/admin-api/server.py). */

export interface KgkUsageUser {
  user: string;
  requests: number;
  failures: number;
  tokens: number;
  spend: number;
  lastActive: string | null;
}

export interface KgkUsageModel {
  model: string;
  requests: number;
  tokens: number;
  spend: number;
}

export interface KgkUsage {
  days: number;
  users: KgkUsageUser[];
  models: KgkUsageModel[];
}

export interface KgkLogItem {
  id: string;
  time: string | null;
  user: string | null;
  model: string | null;
  status: string | null;
  tokens: number | null;
  spend: number;
  prompt: string;
}

export interface KgkLogPage {
  total: number;
  items: KgkLogItem[];
}

export interface KgkLogFilters {
  user: string;
  q: string;
  days: number;
  page: number;
}

export interface KgkLogMessage {
  role: string;
  content: string;
  toolCalls?: string[];
}

export interface KgkLogDetail extends Omit<KgkLogItem, 'prompt'> {
  promptTokens: number | null;
  completionTokens: number | null;
  durationMs: number | null;
  messages: KgkLogMessage[];
  response: string;
  error: string | null;
}

export type KgkRequestStatus = 'pending' | 'approved' | 'denied' | 'all';

export interface KgkToolRequest {
  id: string;
  tool: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  reason: string | null;
  status: Exclude<KgkRequestStatus, 'all'>;
  createdAt: string;
  decidedBy: string | null;
  decidedAt: string | null;
  note: string | null;
}

export type KgkDecision = 'approve' | 'deny';

export interface KgkOffboardResult {
  librechat: string;
  promptLogs: number;
  toolRequests: number;
}

export interface KgkAuditEntry {
  id: string;
  at: string;
  actor: string | null;
  action: string;
  target: string | null;
  details: Record<string, string | number | boolean | null> | null;
}

export type KgkActivityTab = 'usage' | 'prompts' | 'audit';

export interface KgkActivityPageProps {
  activeTab: KgkActivityTab;
  user: string;
  onTabChange: (tab: string) => void;
  onShowUser: (user: string) => void;
}

export interface KgkUsageTabProps {
  onShowUser?: (user: string) => void;
}

export interface KgkPromptsTabProps {
  initialUser: string;
}

export interface KgkLogDrawerProps {
  id: string | null;
  onClose: () => void;
}

export interface KgkMessageProps {
  message: KgkLogMessage;
}

export interface KgkStatusChipProps {
  status: string | null;
}

export interface KgkDecisionTarget {
  request: KgkToolRequest;
  decision: KgkDecision;
}
