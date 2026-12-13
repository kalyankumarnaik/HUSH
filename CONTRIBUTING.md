# Contributing to Hush

Thank you for helping keep **Hush** calm, fast, and privacy-first.

## Local Setup

```bash
pnpm install
pnpm dev
```

## Verification Before Opening a PR

Run strict TypeScript checks, unit tests, lint, and the production build before opening a Pull Request:

```bash
pnpm run typecheck
pnpm test
pnpm run lint
pnpm build
```

## Atomic Commit & PR Guidelines

1. Branch from `main` using a descriptive name (`feat/...`, `fix/...`, `test/...`).
2. Keep each Pull Request small, focused, and split into atomic commits per logical change.
3. Keep updates modular inside `src/components/`, `src/hooks/`, `src/lib/`, and `src/app/api/`.
4. Never commit `.hush-data/` or `.env*.local` files.
5. Open a Pull Request against `main` summarizing changes and observed test results.
