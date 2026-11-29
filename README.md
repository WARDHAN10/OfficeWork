# Goodhouse catalogue

A small, responsive product catalogue proof of concept. Browse the edit, search by product text, open a product, and send a sales enquiry.

## Run locally

Requirements: Node.js 20.12+ and npm.

```sh
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The React app runs in Vite and proxies `/api` to the Node API on port 4000. Copy `.env.example` to `.env` only if you want to change defaults or configure email. The default curated sample catalogue works without a network connection. Set `PRODUCT_SOURCE=fakestore` in `.env` to use the free Fake Store API through the backend.

Run the API and provider tests with `npm test`. Create production assets with `npm run build`; `npm start` serves the built client and API on port 4000.

## Stack and boundaries

- **Client:** React, TypeScript, Vite, and React Router. The UI only talks to the same-origin `/api` routes.
- **Backend:** Node.js, TypeScript, Express 5.
- **Product source:** `ProductRepository` is implemented by `SampleProductRepository` by default or `FakeStoreProductRepository` when `PRODUCT_SOURCE=fakestore`. The Fake Store adapter normalizes the upstream shape, caches for one minute, and falls back to bundled sample products if the first source request fails. That fallback stays selected until restart so product IDs remain stable within a server run. Replace either adapter without changing the routes or UI.
- **Email:** `MailProvider` has a local capture implementation for a no-account demo and an SMTP implementation for real delivery. Set SMTP variables in `.env` and set `SALES_INBOX` to a real recipient to deliver enquiries. No secrets are needed for the default local run.

## Try the enquiry flow

Open a product, choose **Enquire about this piece**, and submit the form. The customer sees a thank-you message. In the default local setup the message is captured by the demo mail provider and appears at [http://localhost:5173/sales-inbox](http://localhost:5173/sales-inbox), which is linked from the footer. The inbox endpoint is disabled in production. With SMTP configured, the same email payload is sent through the SMTP provider instead.

Useful API routes:

- `GET /api/products/featured` — five highest-rated items (rating, then rating count for ties)
- `GET /api/categories`
- `GET /api/products?category=home-living` — sorted category catalogue
- `GET /api/products?q=linen` — case-insensitive substring search over title, description, and category
- `GET /api/products/:id`
- `POST /api/enquiries`

## Project map

```text
src/                         React application, API client, and styling
server/src/app.ts            HTTP routes and request validation
server/src/catalog/          Product source adapter and offline sample set
server/src/mail/             Local and SMTP mail providers
server/tests/                API integration tests
DECISIONS.md                 Assumptions and trade-offs
AI_USAGE.md                  AI workflow and time record
```

