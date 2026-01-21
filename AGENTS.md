# Codex Agent Instructions

When Codex is used in this repository:

- Do not run shell commands without explicit approval.
- Do not modify files without explicit approval.
- Do not access or request secrets (.env, tokens, credentials).
- Do not perform git push, merge, rebase, tag, or release actions.
- Prefer proposing diffs and plans before making changes.

# Repository Guidelines

## Project Structure & Module Organization
- `app/`: React Router app shell (`root.jsx`, `entry.server.jsx`, `routes.js`) with route loaders/actions in `app/routes/*` plus Shopify helpers (`shopify.server.js`, `db.server.js`).
- `extensions/`: Shopify extensions per folder (checkout message, block) with `shopify.extension.toml`, Liquid/JSX entry points, assets, and locales.
- `prisma/`: `schema.prisma` and checked-in migrations under `prisma/migrations/`; edit when models change.
- `public/`: static assets served by Vite; place favicons/logos here.
- `shopify.app.toml` / `shopify.web.toml`: CLI app + webhook config; keep aligned with deployed apps and extensions.

## Build, Test, and Development Commands
- `npm run dev`: Shopify CLI dev server (tunnel, env vars, extension previews).
- `npm run build`: React Router production build in `build/`; `npm run start` serves it locally.
- `npm run setup`: `prisma generate` + `prisma migrate deploy`; run on fresh clones and after schema edits.
- `npm run lint`: ESLint with repo ignores cached in `node_modules/.cache/eslint`.
- `npm run typecheck`: React Router typegen then `tsc --noEmit`.
- `npm run deploy`: deploy app and extension config; `config:*`/`env` scripts link and manage CLI targets.

## Coding Style & Naming Conventions
- ESM JS/TS with 2-space indent, semicolons, and double quotes to match current files.
- Keep loaders/actions colocated with routes; prefer function components and hooks.
- Route filenames follow React Router conventions (`_index.jsx`, `app._index.jsx`, `auth.$.jsx`, `*.server.jsx` for server-only code).
- Favor TypeScript for new modules; reuse types from `@shopify/shopify-app-react-router` and Prisma.
- Run `npm run lint` and `npm run typecheck` before pushing; format with Prettier defaults if your editor applies them.

## Testing Guidelines
- No automated suite yet; add tests with each feature.
- Use Vitest + React Testing Library (Vite-friendly); name files `*.test.tsx` near sources or under `app/__tests__/`.
- Validate embedded flows manually via `npm run dev`, including install/login, webhook callbacks, and extension rendering in a dev store.
- Commit Prisma migrations with schema changes and rerun `npm run setup` after pulling them.

## Commit & Pull Request Guidelines
- Follow Conventional Commit style seen in history (`feat: ...`, `fix: ...`, `chore: ...`); keep subjects imperative.
- Separate logical changes (schema, extensions, UI) into distinct commits where practical.
- PRs should include a short summary, linked issue, and commands run (`lint`, `typecheck`, `build` when relevant).
- Attach screenshots or short clips for UI/extension updates and call out any required follow-up (`npm run setup`, `npm run deploy`).

## Environment & Configuration Tips
- Requires Node.js >= 20.10 and the Shopify CLI; use npm to match `package-lock.json`.
- Manage secrets via `shopify app env`; never commit `.env*`.
- Default storage is SQLite via Prisma; switch provider in `prisma/schema.prisma` for multi-instance hosting and regenerate migrations.
- Keep extension `shopify.extension.toml` versions in sync with app scopes/webhooks and redeploy after changes.
