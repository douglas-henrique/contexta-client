// API client for Contexta backend with NextAuth integration

import { auth } from '@/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper function to handle token_not_valid error
async function handleTokenInvalid() {
  if (typeof window !== 'undefined') {
    // Client-side: sign out and redirect
    const { signOut } = await import('next-auth/react');
    await signOut({ callbackUrl: '/login' });
  }
  // Server-side: just throw error (client will handle)
  throw new Error('Token is not valid');
}

// Helper function to check if response contains token_not_valid error
// Returns true if token is invalid (and logout was triggered)
async function checkTokenValid(response: Response): Promise<boolean> {
  if (!response.ok) {
    try {
      const data = await response.clone().json();
      if (data?.code === 'token_not_valid') {
        await handleTokenInvalid();
        return true; // Token is invalid, logout triggered
      }
    } catch {
      // If response is not JSON, ignore
    }
  }
  return false; // Token is valid or error is not token-related
}

// Helper to get access token from session (client-side)
async function getAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') {
    // Server-side
    const session = await auth();
    return session?.accessToken || null;
  }
  // Client-side - will be handled by components
  return null;
}

// Main API fetch function
export async function apiFetch(
  endpoint: string,
  options: RequestInit = {},
  accessToken?: string
): Promise<Response> {
  // Prepare headers
  const headers: Record<string, string> = {};

  // Copy existing headers
  if (options.headers) {
    if (options.headers instanceof Headers) {
      options.headers.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(options.headers)) {
      options.headers.forEach(([key, value]) => {
        headers[key] = value;
      });
    } else {
      Object.assign(headers, options.headers);
    }
  }

  // Only add Content-Type if not FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Add authorization if token exists
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  } else if (typeof window === 'undefined') {
    // Server-side: try to get token from session
    const token = await getAccessToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  // Make the request
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Check for token_not_valid error
  // If token is invalid, handleTokenInvalid will trigger logout and redirect
  await checkTokenValid(response);
  
  return response;
}

// Specific API functions for server-side or with explicit token

export const documentsAPI = {
  async list(accessToken: string) {
    const response = await apiFetch('/api/documents/', {}, accessToken);
    return response;
  },

  async get(id: number, accessToken: string) {
    const response = await apiFetch(`/api/documents/${id}/`, {}, accessToken);
    return response;
  },

  async upload(file: File, title: string, accessToken: string) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);

    const response = await apiFetch(
      '/api/documents/',
      {
        method: 'POST',
        body: formData,
      },
      accessToken
    );
    return response;
  },

  async delete(id: number, accessToken: string) {
    const response = await apiFetch(
      `/api/documents/${id}/`,
      {
        method: 'DELETE',
      },
      accessToken
    );
    return response;
  },
};

export const profileAPI = {
  async getCurrentUser(accessToken: string) {
    const response = await apiFetch('/api/auth/me/', {}, accessToken);
    return response;
  },

  async updateProfile(data: { first_name?: string; last_name?: string }, accessToken: string) {
    const response = await apiFetch(
      '/api/auth/me/',
      {
        method: 'PATCH',
        body: JSON.stringify(data),
      },
      accessToken
    );
    return response;
  },

  async changePassword(
    oldPassword: string,
    newPassword: string,
    newPasswordConfirm: string,
    accessToken: string
  ) {
    const response = await apiFetch(
      '/api/auth/change-password/',
      {
        method: 'POST',
        body: JSON.stringify({
          old_password: oldPassword,
          new_password: newPassword,
          new_password_confirm: newPasswordConfirm,
        }),
      },
      accessToken
    );
    return response;
  },
};

// Query API (FastAPI)
const QUERY_API_URL =
  process.env.NEXT_PUBLIC_QUERY_API_URL || 'http://localhost:8002';

export const queryAPI = {
  async query(
    query: string,
    tenantId: number,
    options?: {
      top_k?: number;
      rerank_top_k?: number;
      max_context_length?: number;
    }
  ) {
    try {
      const response = await fetch(`${QUERY_API_URL}/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          tenant_id: tenantId,
          top_k: options?.top_k || 10,
          rerank_top_k: options?.rerank_top_k || 5,
          max_context_length: options?.max_context_length || 3000,
        }),
      });

      // Check for token_not_valid error
      await checkTokenValid(response);

      return response;
    } catch (error) {
      // Handle network errors (e.g., FastAPI server not running, CORS issues)
      console.error('Query API error:', error);
      
      // Create a mock response with error for consistent error handling
      return new Response(
        JSON.stringify({
          error: 'Failed to connect to query service. Please ensure the FastAPI server is running.',
          detail: error instanceof Error ? error.message : 'Network error',
        }),
        {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  },
};
