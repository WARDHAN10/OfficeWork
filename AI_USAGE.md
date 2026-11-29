# AI usage notes

## Tools and models

- OpenAI Codex desktop, GPT-6 coding assistant, used to inspect the brief, plan the boundaries, write the app and documentation, and review implementation details.
- Local terminal tools (`pdfinfo`, bundled Poppler `pdftotext`/`pdftoppm`, npm, Node.js test runner, TypeScript) used to inspect the brief and check the build.
- No agent instruction files or third-party coding agents were used.

## Plan

1. Extract the acceptance criteria and constraints from the four-page PDF.
2. Build the React catalogue and a separate Node API with a replaceable product source and mail provider.
3. Add backend integration tests around the critical path, then document setup, assumptions, and next steps.

## Prompts and decisions that shaped the implementation

- “Just build it fast” — prioritize a complete, reviewable critical path over a broad commerce feature set.
- “All product data must go through your backend” (from the brief) — use a same-origin API client and keep Fake Store access in the backend adapter.
- The brief asks for a foundation that can evolve — use `ProductRepository` and `MailProvider` boundaries, with Fake Store/local and SMTP implementations.
- The brief requires no paid account for a local reviewer — make the default mail provider capture messages in a visible development inbox; leave SMTP optional.
- The brief asks for tests — exercise featured ranking, search, categories, product lookup, enquiry validation/delivery, and HTML escaping.

## Review notes

- The PDF extractor was not on the default shell path. `pdfinfo` worked, but `pdftotext` did not; I found the bundled Poppler binary, extracted the full text, and rendered all four pages to check the content.
- Category slugging removes punctuation. A test initially expected `home-and-living` for “home & living”; reviewing the shared `slugify` function showed the correct slug is `home-living`, and the test was corrected to match the actual route contract.
- Browser review caught a source-stability bug that unit-level route tests did not: a delayed Fake Store request could make the server switch from fallback IDs to remote IDs after the cache expired. I latched fallback mode until server restart and added a repository regression test.
- Fake Store availability and the real sales inbox were not assumed during development. The product adapter has an offline fallback, and enquiry tests inject the local mail provider rather than depending on a remote API or SMTP server.

## Time spent

Actual time for this submission, rounded to the nearest five minutes: **about 30 minutes**.

- Planning: about 4 minutes
- Building: about 15 minutes
- Testing: about 5 minutes
- Reviewing: about 6 minutes
