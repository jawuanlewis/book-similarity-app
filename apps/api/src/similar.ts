import { findSimilarBooks, resolveBigBookId, type SimilarCandidate } from "./bigbook.js";
import { searchBooks, getWorkDescription, type Book } from "./openlibrary.js";

export interface Seed {
  id: string;
  title: string;
  authors: string[];
}

const MAX_RESULTS = 20;

function key(title: string, author: string): string {
  return `${title}::${author}`.toLowerCase();
}

export async function getSimilarForSeeds(seeds: Seed[]): Promise<Book[]> {
  if (seeds.length === 0) return [];

  const seedKeys = new Set(seeds.map((s) => key(s.title, s.authors[0] ?? "")));

  // Step 1: Resolve each seed to a Big Book ID
  const bigBookIds = await Promise.all(
    seeds.map((s) => resolveBigBookId(s.title, s.authors[0] ?? "")),
  );

  // Step 2: Get similar books for each resolved seed
  const perSeed = await Promise.all(
    bigBookIds.map((id) => (id ? findSimilarBooks(id) : Promise.resolve([]))),
  );

  // Step 3: Merge across seeds — books suggested by multiple seeds rank higher
  const merged = new Map<string, SimilarCandidate & { score: number }>();
  for (const list of perSeed) {
    for (const candidate of list) {
      const k = key(candidate.title, candidate.authors[0] ?? "");
      if (seedKeys.has(k)) continue;
      const existing = merged.get(k);
      if (existing) {
        existing.score += 1;
      } else {
        merged.set(k, { ...candidate, score: 1 });
      }
    }
  }

  const ranked = [...merged.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);

  // Step 4: Resolve each candidate to an Open Library book for covers + metadata
  const resolved = await Promise.all(
    ranked.map(async (c) => {
      const results = await searchBooks(`${c.title} ${c.authors[0] ?? ""}`, 1);
      return results[0] ?? null;
    }),
  );

  // Step 5: Enrich with descriptions and dedupe
  const seen = new Set(seeds.map((s) => s.id));
  const books: Book[] = [];

  for (const book of resolved) {
    if (!book || seen.has(book.id)) continue;
    seen.add(book.id);
    books.push(book);
  }

  // Fetch descriptions in parallel (best-effort)
  await Promise.all(
    books.map(async (book) => {
      const desc = await getWorkDescription(book.id);
      if (desc) {
        book.description = desc.length > 300 ? desc.slice(0, 297) + "..." : desc;
      }
    }),
  );

  return books;
}
