# Contributing to Hush

Thank you for helping improve **Hush**.

## Development Workflow

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-change
   ```
2. Install dependencies and run the dev server:
   ```bash
   pnpm install
   pnpm dev
   ```
3. Before opening a Pull Request, verify tests, TypeScript, and the production build pass:
   ```bash
   pnpm test
   pnpm typecheck
   pnpm build
   ```
4. Keep each Pull Request small, focused, and split into atomic commits per logical change so reviews and merges stay clean.
5. Keep changes modular inside `src/components/`, `src/lib/`, and `src/app/api/`, and never commit `.hush-data/` or `.env*.local` files.
