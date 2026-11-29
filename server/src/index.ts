import "dotenv/config";
import { createServer } from "node:http";
import { createApp } from "./app.js";
import { FakeStoreProductRepository } from "./catalog/fake-store-repository.js";
import { SampleProductRepository } from "./catalog/sample-product-repository.js";
import { LocalMailProvider, SmtpMailProvider } from "./mail/mail-provider.js";

const products = process.env.PRODUCT_SOURCE === "fakestore"
  ? new FakeStoreProductRepository()
  : new SampleProductRepository();
const localMail = new LocalMailProvider();
const mail = process.env.SMTP_HOST
  ? new SmtpMailProvider({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      user: process.env.SMTP_USER,
      password: process.env.SMTP_PASSWORD,
      secure: process.env.SMTP_SECURE === "true",
      from: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "hello@goodhouse.local",
    })
  : localMail;
const app = createApp({ products, mail, localInbox: mail === localMail ? localMail : undefined });
const port = Number(process.env.PORT ?? 4000);
const server = createServer(app);

server.listen(port, () => console.info(`Goodhouse API listening at http://localhost:${port}`));

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
