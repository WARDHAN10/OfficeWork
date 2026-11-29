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

export interface ProductRepository {
  getAll(): Promise<Product[]>;
  getById(id: number): Promise<Product | undefined>;
}

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export interface MailProvider {
  send(email: OutgoingEmail): Promise<void>;
}

export interface CapturedEmail extends OutgoingEmail {
  id: string;
  createdAt: string;
}

export interface LocalInbox {
  all(): CapturedEmail[];
}

export function slugify(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
