export interface Book {
  id: string;
  title: string;
  authors: string[];
  cover: string | null;
  firstPublished: number | null;
  description: string | null;
  url: string;
  amazonUrl: string | null;
}

const SEARCH_URL = "https://openlibrary.org/search.json";

interface OLSearchDoc {
  key: string;
  title: string;
  author_name?: string[];
  cover_i?: number;
  first_publish_year?: number;
  isbn?: string[];
}

function coverUrl(coverId: number | undefined): string | null {
  if (!coverId) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`;
}

function amazonSearchUrl(title: string, author: string | undefined): string {
  const q = author ? `${title} ${author}` : title;
  return `https://www.amazon.com/s?k=${encodeURIComponent(q)}&i=stripbooks`;
}

function normalizeDoc(doc: OLSearchDoc): Book {
  const workId = doc.key.replace("/works/", "");
  const firstAuthor = doc.author_name?.[0];
  return {
    id: workId,
    title: doc.title,
    authors: doc.author_name ?? [],
    cover: coverUrl(doc.cover_i),
    firstPublished: doc.first_publish_year ?? null,
    description: null,
    url: `https://openlibrary.org${doc.key}`,
    amazonUrl: amazonSearchUrl(doc.title, firstAuthor),
  };
}

export async function searchBooks(query: string, limit = 10): Promise<Book[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    fields: "key,title,author_name,cover_i,first_publish_year,isbn",
  });
  const res = await fetch(`${SEARCH_URL}?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`Open Library search failed: ${res.status}`);
  }
  const data = (await res.json()) as { docs: OLSearchDoc[] };
  return data.docs.map(normalizeDoc);
}

export async function getWorkDescription(workId: string): Promise<string | null> {
  const res = await fetch(`https://openlibrary.org/works/${workId}.json`);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    description?: string | { value: string };
  };
  if (!data.description) return null;
  if (typeof data.description === "string") return data.description;
  return data.description.value ?? null;
}
