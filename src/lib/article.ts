export interface Article {
  id: string;
  title: string;
  lede: string;
  category: string;
  date: string;
  author: string;
  authorTitle: string;
  readMinutes: number;
  image: string;
  body: ArticleSection[];
  quote: { text: string; source: string };
  chart: { label: string; value: number }[];
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
}
