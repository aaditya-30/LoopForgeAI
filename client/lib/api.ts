import { getSession } from "next-auth/react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

/**
 * API client that routes requests to the Express backend.
 * Automatically attaches the NextAuth session JWT for authentication.
 */
async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const session = await getSession();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Attach the session token if available
  if (session) {
    // NextAuth stores the raw JWT in the session token
    // We need to get it from the cookie-based session
    // The token is available via the session callback
    const tokenRes = await fetch("/api/auth/session");
    const tokenData = await tokenRes.json();
    
    // For credentials-based auth with JWT strategy, we need to extract the JWT
    // from the NextAuth cookie. We'll pass the session data as a custom header.
    if (tokenData) {
      // Encode session data as a Bearer token that the backend can verify
      headers["Authorization"] = `Bearer ${await getJWT()}`;
    }
  }

  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers,
  });

  return response;
}

/**
 * Get the raw JWT token from the NextAuth CSRF-protected endpoint.
 * NextAuth v5 beta stores JWTs in HTTP-only cookies, so we use
 * a dedicated API route to extract the token.
 */
async function getJWT(): Promise<string> {
  try {
    const res = await fetch("/api/auth/token");
    if (res.ok) {
      const data = await res.json();
      return data.token || "";
    }
  } catch {}
  return "";
}

export const api = {
  get: (endpoint: string) => fetchWithAuth(endpoint, { method: "GET" }),
  
  post: (endpoint: string, body?: any) =>
    fetchWithAuth(endpoint, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),

  patch: (endpoint: string, body?: any) =>
    fetchWithAuth(endpoint, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: (endpoint: string) =>
    fetchWithAuth(endpoint, { method: "DELETE" }),
};

/**
 * Helper to get the API base URL for direct use in components.
 */
export function getApiUrl(): string {
  return API_BASE_URL;
}
