export interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
}

export interface Category {
  slug: string;
  label: string;
}

export interface Enquiry {
  id: string;
  createdAt: string;
  to: string;
  subject: string;
  text: string;
}
