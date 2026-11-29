# Decisions and assumptions

## Assumptions

- “Top rated” means the five products with the highest numeric rating. Equal ratings are ordered by review count. The home edit contains up to five if a source has fewer items.
- Category pages show the five highest-rated products in that category first, followed by the remaining products in the same rating order.
- Search is a case-insensitive substring match across title, description, and category. Results are sorted by rating. Search terms are trimmed and capped at 100 characters.
- An enquiry needs a name and valid email. Phone and a note are optional. The customer receives a thank-you state after the email provider accepts the message.
- The default curated sample catalogue keeps a consistent home and living visual story; Fake Store can be enabled through the backend when the reviewer wants to inspect that adapter. Neither data set defines the final category taxonomy.

## Simplifications

- The default local provider captures the complete email payload in an in-memory demo sales inbox rather than sending to an external mailbox. This keeps the reviewer setup free of external accounts and makes delivery visible. An SMTP adapter is included for real delivery when a mail host and credentials are available. The demo inbox is development-only and its messages are lost when the server restarts.
- Cart, checkout, accounts, inventory, and an admin CMS are outside the listed acceptance criteria, so the prototype does not imply those flows are ready.
- Search uses an in-memory substring filter. Pagination, typo tolerance, facets, and persistent catalogue storage can be added when the real data volume and product language are known.
- The default data set is bundled so the first local run is reliable and visually coherent. The optional Fake Store adapter uses it as an offline fallback.

## Growth path

The frontend calls a small HTTP API and does not know about Fake Store. Product mapping, caching, and fallback policy live behind `ProductRepository`; enquiry delivery lives behind `MailProvider`. A real product database, content system, or mail service can replace those implementations while the route and component contracts remain stable. The palette and typography are centralized in CSS custom properties, so creative direction can be updated without changing catalogue behavior.

## If I had another day

1. Confirm final product fields, category vocabulary, currency, and image treatment with the entrepreneur’s creative work.
2. Add persistence and idempotency for enquiries, with operational logging and retries for provider failures.
3. Add pagination and richer filters only after measuring the catalogue size and search needs.
4. Run a short usability review on mobile and keyboard/screen reader navigation against the approved visual direction.
5. Add browser-level tests for the customer journey and a deployable AWS configuration once the target environment is known.
