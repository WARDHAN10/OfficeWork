import express, { type NextFunction, type Request, type Response } from "express";
import path from "node:path";
import { enquiryEmail } from "./mail/mail-provider.js";
import { slugify, type LocalInbox, type MailProvider, type ProductRepository } from "./types.js";

interface AppDependencies {
  products: ProductRepository;
  mail: MailProvider;
  localInbox?: LocalInbox;
  demoInboxEnabled?: boolean;
}

function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function compareRating(a: { rating: { rate: number; count: number } }, b: { rating: { rate: number; count: number } }): number {
  return b.rating.rate - a.rating.rate || b.rating.count - a.rating.count;
}

export function createApp({ products, mail, localInbox, demoInboxEnabled = process.env.NODE_ENV !== "production" }: AppDependencies) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.get("/api/categories", async (_req, res, next) => {
    try {
      const all = await products.getAll();
      const categories = [...new Set(all.map((product) => product.category))]
        .map((label) => ({ label, slug: slugify(label) }))
        .sort((a, b) => a.label.localeCompare(b.label));
      res.json({ categories });
    } catch (error) { next(error); }
  });

  app.get("/api/products/featured", async (req, res, next) => {
    try {
      const limit = Math.min(5, Math.max(1, Number.parseInt(String(req.query.limit ?? "5"), 10) || 5));
      const featured = [...await products.getAll()].sort(compareRating).slice(0, limit);
      res.json({ products: featured });
    } catch (error) { next(error); }
  });

  app.get("/api/products", async (req, res, next) => {
    try {
      const search = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100).toLocaleLowerCase() : "";
      const category = typeof req.query.category === "string" ? slugify(req.query.category) : "";
      const result = (await products.getAll())
        .filter((product) => !category || slugify(product.category) === category)
        .filter((product) => !search || `${product.title} ${product.description} ${product.category}`.toLocaleLowerCase().includes(search))
        .sort(compareRating);
      res.json({ products: result });
    } catch (error) { next(error); }
  });

  app.get("/api/products/:id", async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: "Product id must be a positive integer." });
    try {
      const product = await products.getById(id);
      if (!product) return res.status(404).json({ error: "We couldn't find that product." });
      return res.json({ product });
    } catch (error) { return next(error); }
  });

  app.post("/api/enquiries", async (req, res, next) => {
    const { productId, name, email, phone = "", message = "" } = req.body ?? {};
    if (!Number.isSafeInteger(productId) || productId < 1) return res.status(400).json({ error: "Choose a valid product." });
    if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100) return res.status(400).json({ error: "Enter your name (2 to 100 characters)." });
    if (typeof email !== "string" || !isEmail(email.trim())) return res.status(400).json({ error: "Enter a valid email address." });
    if (typeof phone !== "string" || phone.length > 30) return res.status(400).json({ error: "Phone must be 30 characters or fewer." });
    if (typeof message !== "string" || message.length > 1000) return res.status(400).json({ error: "Message must be 1,000 characters or fewer." });
    try {
      const product = await products.getById(productId);
      if (!product) return res.status(404).json({ error: "We couldn't find that product." });
      const to = process.env.SALES_INBOX ?? "sales@goodhouse.local";
      await mail.send(enquiryEmail({ to, productTitle: product.title, name: name.trim(), email: email.trim(), phone: phone.trim(), message: message.trim() }));
      return res.status(201).json({ ok: true, message: "Thank you. Your enquiry has been sent." });
    } catch (error) { return next(error); }
  });

  app.get("/api/demo/outbox", (_req, res) => {
    if (!demoInboxEnabled || !localInbox) return res.status(404).json({ error: "The demo inbox is unavailable." });
    return res.json({ messages: localInbox.all() });
  });

  if (process.env.NODE_ENV === "production") {
    const clientPath = path.resolve(process.cwd(), "dist/client");
    app.use(express.static(clientPath));
    app.get("*path", (_req, res) => res.sendFile(path.join(clientPath, "index.html")));
  }

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("Request failed:", error instanceof Error ? error.message : error);
    if (res.headersSent) return;
    res.status(500).json({ error: "Something went wrong on our side. Please try again." });
  });
  return app;
}
