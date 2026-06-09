import type { Book } from "../types";

interface Props {
  book: Book;
  onClick?: () => void;
}

export function BookRow({ book, onClick }: Readonly<Props>) {
  return (
    <div className="book-row" onClick={onClick} role={onClick ? "button" : undefined}>
      {book.cover ? (
        <img className="book-cover-sm" src={book.cover} alt="" />
      ) : (
        <div className="book-cover-sm book-cover-placeholder" />
      )}
      <div className="book-meta">
        <div className="book-title">{book.title}</div>
        <div className="book-authors">{book.authors.join(", ")}</div>
      </div>
    </div>
  );
}
