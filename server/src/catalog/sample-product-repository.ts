import { fallbackProducts } from "./fallback-products.js";
import type { Product, ProductRepository } from "../types.js";

export class SampleProductRepository implements ProductRepository {
  async getAll(): Promise<Product[]> {
    return fallbackProducts;
  }

  async getById(id: number): Promise<Product | undefined> {
    return fallbackProducts.find((product) => product.id === id);
  }
}
