import 'next-auth';
import 'next-auth/jwt';

// Extend NextAuth types
declare module 'next-auth' {
  interface User {
    id: string;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    accessToken: string;
    refreshToken: string;
  }

  interface Session {
    user: {
      id: number;
      username: string;
      email: string;
      first_name: string;
      last_name: string;
    };
    accessToken: string;
    refreshToken: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    accessToken: string;
    refreshToken: string;
  }
}

// Type definitions for Contexta

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  date_joined: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginResponse {
  user: User;
  tokens: AuthTokens;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name?: string;
  last_name?: string;
}

export interface LoginData {
  username: string;
  password: string;
}

export type DocumentStatus = 'pending' | 'processing' | 'completed' | 'failed';

export interface Document {
  id: number;
  title: string;
  file: string;
  status: DocumentStatus;
  created_at: string;
  updated_at: string;
  owner: number;
}

export interface QuerySource {
  document_id: number;
  chunk_index: number;
  score: number;
  text_preview: string;
}

export interface QueryResponse {
  answer: string;
  sources: QuerySource[];
  query: string;
  tenant_id: number;
}

export interface QueryRequest {
  query: string;
  tenant_id: number;
  top_k?: number;
  rerank_top_k?: number;
  max_context_length?: number;
}
