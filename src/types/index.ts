export interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export interface Repository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  default_branch: string;
  latest_commit_sha: string | null;
  status: "pending" | "processing" | "completed" | "failed";
  created_at: string;
}

export interface RepositoryFile {
  id: number;
  file_path: string;
  language: string | null;
  content_hash: string;
  total_lines: number;
  indexed_at: string;
}

export interface Citation {
  file_path: string;
  start_line: number;
  end_line: number;
  symbol_name?: string | null;
}

export interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  citations: Citation[];
  created_at: string;
}

export interface Conversation {
  id: number;
  title: string;
  created_at: string;
  messages: Message[];
}

export interface ImpactEvidence {
  start_line: number;
  end_line: number;
}

export interface AffectedFile {
  file_path: string;
  impact_level: "high" | "medium" | "low";
  impact_basis: "direct_observed" | "ai_inferred";
  reason: string;
  recommended_changes: string[];
  evidence: ImpactEvidence[];
}

export interface FeatureImpactReport {
  feature_request: string;
  summary: string;
  affected_files: AffectedFile[];
  implementation_steps: string[];
  risks: string[];
  assumptions: string[];
}
