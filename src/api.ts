// Set EXPO_PUBLIC_API_URL to point the app at a deployed backend.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000";

export type Book = {
  open_library_key: string;
  book_name: string;
  authors: string[];
  first_publish_year: number | null;
  cover_url: string | null;
};

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    const { detail } = await response.json();
    throw new Error(detail);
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
