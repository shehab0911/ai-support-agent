# Tidewell Support Agent

## Requirements

- Node.js 20.9 or newer and npm.
- A Google Gemini API key from Google AI Studio for document-grounded answers.
- Docker Engine with Docker Compose v2 for the container deployment.
- A persistent volume for `data/state.json`. The JSON store is for a single Node.js process; do not deploy it to an ephemeral or multi-instance filesystem.

## System Architecture

```mermaid
flowchart LR
    Customer[Customer chat] --> ChatAPI[POST /api/chat]
    Staff[Lena staff view] --> StaffAPI[GET /api/staff]

    ChatAPI --> Agent[Support agent]
    Agent --> Safety[Safety and escalation rules]
    Agent --> Orders[Verified order lookup]
    Agent --> Booking[Booking validation]
    Agent --> Knowledge[Supplied Tidewell documents]

    Knowledge --> Gemini[Google Gemini API]
    Orders --> Storage[(Neon on Vercel / JSON locally)]
    Booking --> Storage
    Agent --> Storage

    Storage --> StaffAPI
    StaffAPI --> Staff
```

The agent uses deterministic rules for privacy, safety, order verification, escalation, and booking checks. Gemini is used only for document-grounded synthesis after the supported rules run. Staff records include complete transcripts, handoffs with reasons, and created bookings.

## System Pictures

### Customer Chat

![Customer chat system picture](system%20picture/Customer%20chat.png)

### Staff View

![Staff view system picture](system%20picture/Staff%20view.png)

## Run Locally

```powershell
npm ci
Copy-Item .env.example .env.local
```

Edit `.env.local` and set `GEMINI_API_KEY` and a strong `STAFF_PASSWORD`. The default model is `gemini-3.5-flash-lite` through Gemini `generateContent`. Create the key in Google AI Studio using a project without active billing if you require the unpaid tier; quotas vary by model, account, and region. Keep `.env.local` private and never commit it. Without a Gemini key or when its quota is unavailable, document questions are safely handed to the office. Booking data is parsed locally and is not sent to Gemini.

Google's unpaid-tier terms allow submitted prompts and responses to be used to improve Google products and reviewed by people, and explicitly prohibit submitting personal, sensitive, or confidential information. Order lookup and booking are local; common personal identifiers are redacted from general questions before a model call, but redaction cannot guarantee removal of every personal detail. Do not include personal, sensitive, or confidential information in general questions to the unpaid model. Use a paid service tier instead when those data-use terms are not acceptable; paid usage may incur charges.

Start the app:

```powershell
npm run dev
```

Open `http://localhost:3000` for customer chat and `http://localhost:3000/staff` for the staff view. Local development does not require staff authentication. In production, set `STAFF_USERNAME` and `STAFF_PASSWORD`; the staff API fails closed if either is missing. Use HTTPS for production Basic Auth.

## Verify

```powershell
npm run typecheck
npm run eval
npm run build
npm run start
```

`npm run eval` runs 20 deterministic behavior conversations with a stub model, prints the actual pass rate, and makes no API calls. The eval checks agent rules and source handling; it does not certify live model output. `npm run build` creates the production build and `npm run start` serves it.

## Runtime Configuration

See `.env.example` for `GEMINI_MODEL`, `GEMINI_API_KEY`, `STAFF_USERNAME`, and `STAFF_PASSWORD`. Store all real credentials in the deployment platform's secret manager. The Gemini free tier is quota-limited; if unavailable, model-dependent answers hand off rather than switching to a paid tier.

On Docker/local, conversation data is stored in `data/state.json`, created on first write. Docker must retain that path across restarts and run a single app instance. On Vercel, Neon/Postgres is used for conversations, messages, handoffs, and bookings. Set `DATABASE_URL` (preferred) or Neon/Vercel's `POSTGRES_URL` environment variable. The four tables are created automatically when the first Vercel database operation runs. The supplied Tidewell source files are read-only application inputs and must remain present in the deployed app.

## Docker Production Run

Set `GEMINI_API_KEY`, `STAFF_USERNAME`, and a strong `STAFF_PASSWORD` in `.env.local`. Do not put credentials in `.env.example` or bake them into the image. Build and start the single production instance:

```powershell
docker compose --env-file .env.local up --build -d
docker compose ps
docker compose logs -f tidewell
```

Open `http://localhost:3000` for local container testing. Put the service behind a TLS-terminating reverse proxy before exposing staff Basic Auth to a network. Compose creates a named `tidewell-data` volume for `/app/data`; it survives container replacement but is not a backup. Back it up using the host's volume backup process. Keep this service to one replica because the JSON file store is not multi-instance safe.

Stop the container without deleting stored data:

```powershell
docker compose down
```

## Current Limits

- Refund automation is intentionally not implemented; every refund request is handed to the office.
- Live app: `https://ai-support-agent-pied.vercel.app/`
- Repository: `https://github.com/shehab0911/ai-support-agent`
- Docker and live Vercel/Neon chat, staff authentication, booking persistence, order privacy/conflicts, safety, and handoff flows were verified with synthetic cleanup. Check Gemini API usage/billing and review unpaid-tier data terms before real customer data is used. Database backups and stronger staff authentication are operational follow-ups.