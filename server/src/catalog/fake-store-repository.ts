import { fallbackProducts } from "./fallback-products.js";
import type { Product, ProductRepository } from "../types.js";

interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating?: { rate?: number; count?: number };
}

export class FakeStoreProductRepository implements ProductRepository {
  private cache: Product[] | undefined;
  private cacheAt = 0;
  private usingFallback = false;

  constructor(
    private readonly baseUrl = process.env.FAKE_STORE_URL ?? "https://fakestoreapi.com",
    private readonly fetcher: typeof fetch = fetch,
    private readonly cacheTtlMs = 60_000,
    private readonly fallback: Product[] = fallbackProducts,
  ) {}

  async getAll(): Promise<Product[]> {
    if (this.usingFallback && this.cache) return this.cache;
    if (this.cache && Date.now() - this.cacheAt < this.cacheTtlMs) return this.cache;
    try {
      const response = await this.fetcher(`${this.baseUrl}/products`, { signal: AbortSignal.timeout(5_000) });
      if (!response.ok) throw new Error(`Fake Store API returned ${response.status}`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("Fake Store API returned an unexpected response");
      this.cache = data.map((item) => this.normalize(item as FakeStoreProduct));
      this.cacheAt = Date.now();
      return this.cache;
    } catch (error) {
      if (this.cache) return this.cache;
      console.warn("Product source unavailable; using local sample catalogue.", error instanceof Error ? error.message : error);
      this.cache = this.fallback;
      this.cacheAt = Date.now();
      this.usingFallback = true;
      return this.cache;
    }
  }

  async getById(id: number): Promise<Product | undefined> {
    return (await this.getAll()).find((product) => product.id === id);
  }

  private normalize(item: FakeStoreProduct): Product {
    return {
      id: item.id,
      title: item.title,
      price: item.price,
      description: item.description,
      category: item.category,
      image: item.image,
      rating: { rate: item.rating?.rate ?? 0, count: item.rating?.count ?? 0 },
    };
  }
}
