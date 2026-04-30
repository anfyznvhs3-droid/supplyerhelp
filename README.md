# Supplier LOT Measurement Portal

Greenfield pilot scaffold for a supplier-facing LOT measurement portal and an internal
quality dashboard.

## Pilot scope

- One supplier
- One part or part family
- Three to five fixed measurement fields
- One-time supplier onboarding code, then automatic login on the same device
- Internal dashboard for current trends and late or missing follow-up
- KakaoTalk share-text flow, not deep API automation

## Local setup

```bash
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:3000`.

The default SQLite database path is repo-root `data/dev.db`.

## Verification

```bash
npm run lint
npm run test
npm run build
```

## Container

Create `.env` first:

```bash
copy .env.example .env
```

Then run:

```bash
docker compose up -d --build
```

SQLite data is expected under the repo `data/` directory.
