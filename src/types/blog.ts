export type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  alt: string;
  author: string;
  date: string;
  readTime: string;
  sections: {
    id: string;
    title: string;
    body: string[];
  }[];
};
