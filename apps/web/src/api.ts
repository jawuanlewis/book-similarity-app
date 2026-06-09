import type { Book } from "./types";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

async function jsonOrThrow<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export async function searchBooks(query: string): Promise<Book[]> {
  const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
  const data = await jsonOrThrow<{ books: Book[] }>(res);
  return data.books;
}

export async function getSimilar(seeds: Book[]): Promise<Book[]> {
  const res = await fetch(`${API_BASE}/api/similar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ seeds }),
  });
  const data = await jsonOrThrow<{ books: Book[] }>(res);
  return data.books;
}
