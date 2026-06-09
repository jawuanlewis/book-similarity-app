import { useState } from "react";
import { getSimilar } from "./api";
import { ResultCard } from "./components/ResultCard";
import { SearchBar } from "./components/SearchBar";
import { SeedChips } from "./components/SeedChips";
import type { Book } from "./types";

const MAX_SEEDS = 5;

export function App() {
  const [seeds, setSeeds] = useState<Book[]>([]);
  const [results, setResults] = useState<Book[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addSeed(book: Book) {
    setSeeds((prev) => {
      if (prev.some((b) => b.id === book.id) || prev.length >= MAX_SEEDS) {
        return prev;
      }
      return [...prev, book];
    });
  }

  function removeSeed(id: string) {
    setSeeds((prev) => prev.filter((b) => b.id !== id));
  }

  async function findSimilar() {
    setLoading(true);
    setError(null);
    setResults(null);
    try {
      const books = await getSimilar(seeds);
      setResults(books);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Readalike</h1>
        <p>Pick books you love, get a list of similar ones.</p>
      </header>

      <SearchBar onSelect={addSeed} />
      <SeedChips seeds={seeds} onRemove={removeSeed} />

      <div className="actions">
        <button
          className="btn-primary"
          disabled={seeds.length === 0 || loading}
          onClick={findSimilar}
        >
          {loading ? "Finding…" : "Find similar books"}
        </button>
      </div>

      <section className="results">
        {error && <p className="status error">{error}</p>}
        {!error && results?.length === 0 && (
          <p className="status">No similar books found. Try different picks.</p>
        )}
        {results && results.length > 0 && (
          <>
            <p className="section-label">Similar books</p>
            <div className="results-grid">
              {results.map((book) => (
                <ResultCard key={book.id} book={book} />
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
