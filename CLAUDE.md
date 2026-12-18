# Papelito

Free, open-source Secret Santa PWA. Organizers create draws with exclusions; participants get a private link to see who they give a gift to and manage wish lists. First real use: a family draw, Christmas 2026.

@AGENTS.md

## Stack

- Next.js (App Router, `src/` directory) + TypeScript strict
- Tailwind CSS + shadcn/ui
- PostgreSQL + Prisma
- Auth.js for organizers; participants use token links, no accounts
- Vitest (unit), Playwright (E2E)
- pnpm, Node 22 (`.nvmrc`)
- Deployed with Docker Compose on a homelab behind a Cloudflare Tunnel

The Next.js version is recent: read the bundled docs in `node_modules/next/dist/docs/` before using an API you are not sure about (see `AGENTS.md`).

## Commands

```bash
pnpm dev            # dev server
pnpm lint           # ESLint
pnpm typecheck      # next typegen + tsc
pnpm test           # Vitest, single run (pnpm test:watch for watch mode)
pnpm format         # Prettier
pnpm build          # production build
```

## Language rules

- Code, comments, commit messages, PRs, issues and docs: **English**.
- UI copy: **Spanish**, always through i18n message files, never hard-coded in components.

## Conventions

- Branches: `<type>/<issue>-<short-slug>`, e.g. `feat/19-draw-algorithm`.
- Commits and PR titles: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).
- One issue per PR, small and focused. The PR description starts with `Closes #N`, explains what and why, and how to test.
- `main` is protected: PRs only, squash merge, signed commits, linear history.
- Prefer server components; add `"use client"` only where interactivity requires it.
- Validate all input on the server with zod. Use explicit Prisma `select`s; never pass whole database objects to client components.
- Domain logic (draw algorithm, token handling, authorization checks) lives in plain TypeScript modules with unit tests, independent of React and Next.js.
- Tests live next to the code as `*.test.ts(x)` under `src/`. They run in Node by default; component tests add `// @vitest-environment jsdom` at the top. Async Server Components can't be unit-tested with Vitest: cover them with Playwright.

## Security

Security and privacy requirements are in **`docs/security.md`**. Read it before touching anything related to auth, tokens, assignments, wish lists, data access, caching, headers, dependencies or infrastructure. The non-negotiables:

- A participant reaches only their own data and their recipient's wish list.
- An organizer reaches only their own draws and never sees assignments except through the explicit, audited reveal.
- Participant tokens: ≥128-bit random, stored hashed, never logged.

## Review workflow

Every PR is reviewed by two agents in `.claude/agents/` before human review:

- **`code-reviewer`**: requirements from the linked issue, bugs, tests, code quality.
- **`security-reviewer`**: access control, data exposure, tokens, injection, headers, supply chain, privacy, against `docs/security.md`.

Run both on the PR, fix every blocker/major (code) and critical/high/medium (security) finding, then post a summary of both reviews on the PR. The repository owner does the final review and merges.
