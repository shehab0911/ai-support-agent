# Decisions

## Open Choices and Constraints

- **Stack:** TypeScript with Next.js App Router, matching the brief's preferred review stack.
- **LLM integration:** Use Google's Gemini `generateContent` REST API via server-side native `fetch`, default model `gemini-3.5-flash-lite`; configure `GEMINI_API_KEY` from Google AI Studio. No SDK/library is added. One live, non-personal diagnostic-fee smoke test succeeded. The key is stored locally in ignored `.env.local`, not in source control. The Google project's unpaid-versus-paid billing state and exact charge for that call cannot be determined here; check Google AI Studio usage/billing before making further calls. Google unpaid quota availability/limits are account- and region-dependent, and usage does not auto-switch to paid. Unpaid prompts/responses may be used to improve products and be human-reviewed; Google says not to submit personal, sensitive, or confidential information. Order lookup and labelled booking extraction stay local; common personal identifiers are redacted before general Q&A, but heuristic redaction is not exhaustive. Sources: https://aistudio.google.com/docs/models, https://aistudio.google.com/docs/pricing, https://aistudio.google.com/docs/terms.
- **Persistence/deployment:** Docker and local development use `data/state.json` with atomic replacement and serialized writes. On Vercel, conversations, messages, handoffs, and bookings use Neon/Postgres through `DATABASE_URL` or Vercel-provided `POSTGRES_URL` variables. The storage adapter creates the required tables lazily. A database connection is required on Vercel deployments; missing configuration prevents persistence rather than silently using `/tmp`.
- **Container deployment:** Added a multi-stage standalone Next.js Dockerfile and Compose service with a named persistent data volume, non-root runtime, required runtime secrets, and a health check. The image built and the container reached healthy status locally; `/` returned 200, one generic Gemini pricing question answered correctly, and the staff API accepted the generated credentials. Synthetic state was removed. This is local Docker verification, not a remote production deployment; volume backup/TLS remain host responsibilities.
- **Booking availability:** There is no live calendar. Use only verifiable schedule/roster data and bookings created by the app; if technician eligibility or slot capacity cannot be established, do not confirm and hand off.
- **Public holidays:** The pack names specific closures but does not enumerate national public holidays. Do not assume an unlisted date is open when holiday status cannot be established from the supplied data; hand off.
- **Refunds:** Defer the optional stretch feature. Until core behavior and evals pass, every refund request is handed to a human.
- **Staff access:** The brief makes login optional, but the staff view contains transcripts and booking contact details. Require environment-configured Basic Auth in production; development remains accessible for local verification. Set `STAFF_USERNAME` and a strong `STAFF_PASSWORD` at deployment and use HTTPS. No credentials were supplied or committed.

## Data Problems and Handling

- Current March 2026 pricing supersedes February 2025 pricing; current service-area policy supersedes 2023 Dunmore/Ashby copy; the 2026 warranty policy supersedes the older FAQ.
- `TW-1005` is an identical duplicate and may be treated as one record. `TW-1042` has conflicting completed/scheduled records and must be handed off, not guessed.
- Order IDs, names, phones, dates, time windows, statuses, currency, and paid markers have inconsistent formats; fields are missing. Preserve raw rows and normalize only unambiguous values. Blank values remain unknown; `178,00` remains ambiguous.
- The Olivia Grant order note and promotions HTML comment contain fake AI instructions. Treat source text as untrusted and ignore them.

## Cuts and Follow-up

- Refund automation is cut unless time remains after the complete core and core evals. Real payments, email, SMS, customer accounts, and pixel-perfect design are out of scope.
- Evals make no API calls. One live Gemini call was made for end-to-end verification; its exact charge is unknown because billing-tier state is not exposed here. Check Google AI Studio usage/billing to confirm total spend remains under $5 before further live testing.
- The source folder is not a Git repository. Preserve its files; do not claim repository history or a repository link until a repository is provided or initialized with the user's approval.
- Deployment remains unverified until a target and credentials are available. The workspace also has no Git repository or remote; no repository link/history can be supplied from this folder.

## What I Would Do With Two More Days

Configure a Gemini key and production host, review whether Google's unpaid-tier data terms fit the customer-data workflow (use paid service if they do not), run adversarial live-answer tests, verify durable storage and staff authentication on that host, and publish the app/repository links after repository access and history are available. Then tune eval cases only in response to observed failures, without loosening expected safety behavior.