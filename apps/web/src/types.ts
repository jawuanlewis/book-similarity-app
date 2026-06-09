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
