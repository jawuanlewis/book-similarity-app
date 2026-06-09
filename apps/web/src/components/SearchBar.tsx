import { useEffect, useRef, useState } from "react";
import { searchBooks } from "../api";
import type { Book } from "../types";
import { BookRow } from "./BookRow";

interface Props {
  onSelect: (book: Book) => void;
}

export function SearchBar({ onSelect }: Readonly<Props>) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Book[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => {
      searchBooks(q)
        .then((books) => {
          setResults(books);
          setOpen(true);
        })
        .catch(() => setResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleSelect(book: Book) {
    onSelect(book);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div ref={containerRef}>
      <div className="search">
        <input
          type="text"
          value={query}
          placeholder="Search for a book…"
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
        />
      </div>
      {open && results.length > 0 && (
        <div className="dropdown">
          {results.map((book) => (
            <BookRow key={book.id} book={book} onClick={() => handleSelect(book)} />
          ))}
        </div>
      )}
    </div>
  );
}
