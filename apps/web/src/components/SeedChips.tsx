import type { Book } from "../types";

interface Props {
  seeds: Book[];
  onRemove: (id: string) => void;
}

export function SeedChips({ seeds, onRemove }: Readonly<Props>) {
  if (seeds.length === 0) return null;
  return (
    <div className="selected">
      <p className="section-label">Selected books</p>
      <div className="chips">
        {seeds.map((book) => (
          <span className="chip" key={book.id}>
            {book.title} — {book.authors[0]}
            <button
              type="button"
              aria-label={`Remove ${book.title}`}
              onClick={() => onRemove(book.id)}
            >
              ×
            </button>
          </span>
        ))}
      </div>
    </div>
  );
}
