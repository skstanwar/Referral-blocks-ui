const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
let currentUserPromise: Promise<any> | null = null;

export function getCurrentUser<T = any>(force = false): Promise<T> {
  if (!currentUserPromise || force) {
    currentUserPromise = api<T>("/auth/me").catch((error) => {
      currentUserPromise = null;
      throw error;
    });
  }
  return currentUserPromise as Promise<T>;
}

export function clearCurrentUserCache() {
  currentUserPromise = null;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_URL}${path}`, { ...options, headers, credentials: "include", cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => ({ message: "Request failed" }));
    throw new Error(body.message || "Request failed");
  }
  return response.json();
}
