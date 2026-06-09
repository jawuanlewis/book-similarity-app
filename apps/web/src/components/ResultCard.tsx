import type { Book } from "../types";

interface Props {
  book: Book;
}

export function ResultCard({ book }: Readonly<Props>) {
  return (
    <div className="result-card">
      <div className="result-card-inner">
        {book.cover ? (
          <img className="result-cover" src={book.cover} alt="" />
        ) : (
          <div className="result-cover result-cover-placeholder" />
        )}
        <div className="result-info">
          <div className="result-title">{book.title}</div>
          <div className="result-authors">{book.authors.join(", ")}</div>
          {book.firstPublished && (
            <div className="result-year">{book.firstPublished}</div>
          )}
          {book.description && <p className="result-description">{book.description}</p>}
          <div className="result-links">
            <a className="result-link" href={book.url} target="_blank" rel="noreferrer">
              Open in Library ↗
            </a>
            {book.amazonUrl && (
              <a
                className="result-link"
                href={book.amazonUrl}
                target="_blank"
                rel="noreferrer"
              >
                Buy on Amazon ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
