import { deepEqual, doesNotMatch, equal, match } from "node:assert/strict";
import { describe, it } from "node:test";
import request from "supertest";
import { createApp } from "../src/app.js";
import { fallbackProducts } from "../src/catalog/fallback-products.js";
import { LocalMailProvider } from "../src/mail/mail-provider.js";
import type { ProductRepository } from "../src/types.js";

const repository: ProductRepository = {
  async getAll() { return fallbackProducts; },
  async getById(id) { return fallbackProducts.find((product) => product.id === id); },
};

describe("catalogue API", () => {
  it("returns five highest rated products for the home edit", async () => {
    const response = await request(createApp({ products: repository, mail: new LocalMailProvider() })).get("/api/products/featured");
    equal(response.status, 200);
    equal(response.body.products.length, 5);
    deepEqual(response.body.products.map((product: { rating: { rate: number } }) => product.rating.rate), [4.9, 4.8, 4.7, 4.6, 4.6]);
  });

  it("filters category and matching search terms through the backend", async () => {
    const app = createApp({ products: repository, mail: new LocalMailProvider() });
    const category = await request(app).get("/api/products?category=home-living");
    equal(category.body.products.length, 6);
    const search = await request(app).get("/api/products?q=walnut");
    deepEqual(search.body.products.map((product: { title: string }) => product.title), ["Walnut Serving Board"]);
  });

  it("returns product details and a clear not-found response", async () => {
    const app = createApp({ products: repository, mail: new LocalMailProvider() });
    equal((await request(app).get("/api/products/1001")).body.product.title, "Everyday Ceramic Pour-over");
    equal((await request(app).get("/api/products/9999")).status, 404);
    equal((await request(app).get("/api/products/nope")).status, 400);
  });

  it("validates and captures an enquiry for the local sales inbox", async () => {
    const mail = new LocalMailProvider();
    const app = createApp({ products: repository, mail, localInbox: mail });
    const invalid = await request(app).post("/api/enquiries").send({ productId: 1001, name: "A", email: "bad" });
    equal(invalid.status, 400);
    const sent = await request(app).post("/api/enquiries").send({ productId: 1001, name: "Avery Lane", email: "avery@example.com", message: "Is this available?" });
    equal(sent.status, 201);
    match(sent.body.message, /Thank you/);
    const inbox = await request(app).get("/api/demo/outbox");
    equal(inbox.body.messages[0].subject, "New enquiry: Everyday Ceramic Pour-over");
    match(inbox.body.messages[0].text, /avery@example\.com/);
  });

  it("escapes enquiry content in the HTML email", async () => {
    const mail = new LocalMailProvider();
    const app = createApp({ products: repository, mail });
    await request(app).post("/api/enquiries").send({ productId: 1001, name: "Avery <script>", email: "avery@example.com", message: "<b>hello</b>" });
    match(mail.all()[0].html ?? "", /&lt;script&gt;/);
    doesNotMatch(mail.all()[0].html ?? "", /<script>/);
  });
});
