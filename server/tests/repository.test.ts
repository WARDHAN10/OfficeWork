import { deepEqual, equal } from "node:assert/strict";
import { describe, it } from "node:test";
import { FakeStoreProductRepository } from "../src/catalog/fake-store-repository.js";
import { fallbackProducts } from "../src/catalog/fallback-products.js";

describe("Fake Store product repository", () => {
  it("keeps the fallback catalogue stable for the lifetime of the server", async () => {
    let requests = 0;
    const fetcher: typeof fetch = async () => {
      requests += 1;
      throw new Error("offline");
    };
    const repository = new FakeStoreProductRepository("https://example.test", fetcher, 0, fallbackProducts);
    const initial = await repository.getAll();
    const afterCacheExpiry = await repository.getAll();

    equal(requests, 1);
    deepEqual(afterCacheExpiry.map((product) => product.id), initial.map((product) => product.id));
    equal(await repository.getById(1001).then((product) => product?.title), "Everyday Ceramic Pour-over");
  });
});
