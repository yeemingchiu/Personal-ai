# Personal AI

Backend-first TypeScript + Node.js foundation for a natural-language-driven personal operations system. The codebase is organized as a pragmatic DDD modular monolith for a local-first, single-user MVP.

## Architecture

Core write pipeline:

`RawMessage -> IntentParseResult -> DomainCommand(s) -> Application Service -> Domain Event(s) -> Query Models`

Key rules enforced in the initial structure:

- Parsing and AI orchestration persist only to ingestion tables (`RawMessageRecord`, `IntentParseRecord`) plus domain-event storage.
- Business writes happen only through bounded-context application services.
- HTTP routes stay thin and delegate immediately to application services or query services.
- SQLite is the first persistence target through Prisma; repositories remain interface-driven so PostgreSQL / Supabase can replace the infrastructure layer later.

## Folder Shape

```text
src/
  modules/
    orchestration/
    inbox/
    finance/
    work/
    life-ops/
    reminder/
  shared/
    contracts/
    domain/
    application/
    infrastructure/
```

Each bounded context follows the same internal shape:

- `domain`: aggregates/entities and domain events
- `application`: commands, service layer, repository ports, query services
- `infrastructure`: Prisma adapters and HTTP route registration

## Current MVP Decisions

- `orchestration` owns intake, parsing, traceability, and command dispatch.
- `inbox`, `finance`, `work`, `life-ops`, and `reminder` own business data and application logic.
- Query models are currently mapped from business aggregates via query services rather than separate projection tables. That keeps the MVP small while preserving a clean seam for later read-model specialization.
- A rule-based parser stands in for the future AI layer. It already produces the same typed `IntentParseResult` contract the real parser can adopt later.

## Local Setup

1. Copy `.env.example` to `.env`.
2. Run `npm install`.
3. Run `npx prisma migrate dev --name init`.
4. Run `npm run prisma:generate`.
5. Run `npm run dev`.

If `PORT` is not set, the server defaults to `3001`.

## HTTP Surface

- `POST /api/messages`
- `GET /api/inbox/items`
- `GET /api/finance/entries`
- `GET /api/work/items`
- `GET /api/life-ops/items`
- `GET /api/reminders`
- `GET /health`

## Next Useful Steps

- Replace the rule-based parser with the real AI parse adapter behind `IntentParserPort`.
- Add transaction boundaries or an outbox when command fan-out grows.
- Split query storage into dedicated read models where list/read performance or frontend needs justify it.
- Add tests around intent routing and application service invariants before broadening the command set.
