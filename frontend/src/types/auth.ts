import type { ResumeData } from "./resume";

export interface User {
  id: number;
  name: string;
  email: string;
  provider: "email" | "google" | "facebook";
  avatar_url?: string;
  created_at: string;
  resumes_count?: number;
}

export interface SavedResume {
  id: number;
  user_id?: number | null;
  title: string;
  template_id: string;
  accent_color: string;
  font_family: string;
  data: ResumeData;
  ats_score: number;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}
