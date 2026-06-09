import { config } from "./config.js";

const API_BASE = "https://api.bigbookapi.com";

interface BigBookSearchResult {
  id: number;
  title: string;
  image?: string;
  authors?: string[];
}

interface BigBookSimilarBook {
  id: number;
  title: string;
  subtitle?: string;
  image?: string;
  authors?: string[];
}

export interface SimilarCandidate {
  bigBookId: number;
  title: string;
  authors: string[];
  image: string | null;
}

async function bigBookGet<T>(path: string): Promise<T> {
  const separator = path.includes("?") ? "&" : "?";
  const url = `${API_BASE}${path}${separator}api-key=${config.bigBook.apiKey}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Big Book API ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function resolveBigBookId(
  title: string,
  author: string,
): Promise<number | null> {
  const query = `${title} ${author}`.trim();
  try {
    const data = await bigBookGet<{
      books?: BigBookSearchResult[];
    }>(`/search-books?query=${encodeURIComponent(query)}&number=1`);
    return data.books?.[0]?.id ?? null;
  } catch (err) {
    console.warn(`Big Book search failed for "${query}":`, err);
    return null;
  }
}

export async function findSimilarBooks(bigBookId: number): Promise<SimilarCandidate[]> {
  try {
    const data = await bigBookGet<{
      similar_books?: BigBookSimilarBook[];
    }>(`/${bigBookId}/similar`);
    return (data.similar_books ?? []).map((b) => ({
      bigBookId: b.id,
      title: b.title,
      authors: b.authors ?? [],
      image: b.image ?? null,
    }));
  } catch (err) {
    console.warn(`Big Book similar failed for id ${bigBookId}:`, err);
    return [];
  }
}
