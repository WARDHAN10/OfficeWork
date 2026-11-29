import type { Category, Enquiry, Product } from "./types";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "Something went wrong. Please try again.");
  }
  return payload as T;
}

export const api = {
  featured: () => request<{ products: Product[] }>("/products/featured"),
  categories: () => request<{ categories: Category[] }>("/categories"),
  products: (params: { category?: string; q?: string } = {}) => {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.q) query.set("q", params.q);
    return request<{ products: Product[] }>(`/products?${query.toString()}`);
  },
  product: (id: string) => request<{ product: Product }>(`/products/${id}`),
  enquire: (body: { productId: number; name: string; email: string; phone?: string; message?: string }) =>
    request<{ ok: true; message: string }>("/enquiries", { method: "POST", body: JSON.stringify(body) }),
  outbox: () => request<{ messages: Enquiry[] }>("/demo/outbox"),
};
