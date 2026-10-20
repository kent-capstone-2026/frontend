import { API_URL, getAccessToken, refreshSession } from "@/auth/session";

export { API_URL };

export type Book = {
  open_library_key: string;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
};

/**
 * Fetch from the API as the signed-in user. Every route except /auth/* requires a
 * token; on a 401 the session is refreshed once and the call retried, and if that
 * fails the app is signed out (AuthProvider listens for it).
 */
async function request(path: string, init?: RequestInit, retry = true): Promise<Response> {
  const headers = new Headers(init?.headers);
  const token = getAccessToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  if (response.status === 401 && retry) {
    const user = await refreshSession();
    if (user) return request(path, init, false);
  }
  if (!response.ok) {
    const detail = await response.json().then((j) => j.detail).catch(() => null);
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  return response;
}

export async function searchBooks(title: string): Promise<Book[]> {
  const response = await request(
    `/books/search?title=${encodeURIComponent(title)}`,
  );
  return response.json();
}

// `query` is the search the book came from; the backend only saves books it returned.
export async function saveBook(
  query: string,
  openLibraryKey: string,
): Promise<void> {
  await request("/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, open_library_key: openLibraryKey }),
  });
}
