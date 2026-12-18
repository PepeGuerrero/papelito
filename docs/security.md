# Security and privacy model

This is the source of truth for Papelito's security requirements. Every change must keep these invariants; the `security-reviewer` agent checks pull requests against this document.

## What we protect

| Asset                               | Why it matters                                                                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| **Assignments** (who gives to whom) | The whole point of the game. A leak ruins the draw for everyone.                          |
| **Participant access tokens**       | A token _is_ the identity of a participant. Whoever has it sees that person's assignment. |
| **Wish lists**                      | Personal preferences, sometimes links to shops and price hints.                           |
| **Organizer accounts**              | Control over draws: participants, exclusions, redraws, reveal.                            |
| **Personal data**                   | Names, optional emails, push subscriptions. Subject to GDPR.                              |

## Who we defend against

- **Anonymous internet users** probing the public site: enumeration, injection, brute force, scraping.
- **A participant** trying to see more than their own assignment (other people's assignments, other draws).
- **An organizer** trying to read another organizer's draws, or to see assignments of their own draw _without_ the explicit, audited reveal.
- **Link-preview bots** (WhatsApp, Telegram, Slack) that fetch shared links automatically.
- **A compromised or malicious dependency.**
- **Accidental leaks by us**: logs, caches, error messages, analytics, Referer headers, client bundles.

Out of scope: the server administrator, who can always read the database. Papelito protects against accidental spoilers by the organizer, not against the person who runs the server.

## Invariants

### Access control

1. **A participant can only read**: their own profile, their own assignment, their own wish list, and the wish list of the person they give to (or the group's lists, depending on the visibility decision in #26). Nothing else, including other draws.
2. **A participant can only write** their own wish list.
3. **An organizer can only access draws they own.** Every query that touches a draw is scoped by the authenticated owner, never by an ID sent by the client alone.
4. **Organizers never receive assignments** from any endpoint, server component, server action, export or error message, except through the explicit reveal action. That action requires confirmation, writes an audit event, and the event is visible to every participant of the draw.
5. **Authorization is checked on the server for every request**: route handlers, server actions and server components. Hiding a button is not access control. Server actions are public HTTP endpoints and are treated as such.
6. **Identifiers are not secrets.** Database IDs may be guessable; access must never depend on an ID being hard to guess.

### Participant tokens

7. Generated with a CSPRNG (`crypto.randomBytes` or `crypto.getRandomValues`), at least **128 bits** of entropy, URL-safe encoding.
8. **Stored only as a hash** (SHA-256 is adequate for high-entropy random tokens). Looked up by hash; the plain token exists only in the URL given to the participant.
9. **Never logged**, never sent to analytics or error trackers, never included in error messages.
10. Pages reachable with a token send `Referrer-Policy: no-referrer` so the token does not leak to external sites (for example, links in wish lists).
11. The organizer can regenerate a participant's token; the old one stops working immediately.
12. Visits by link-preview bots must not count as the participant opening their link, and preview responses must not contain the assignment.

### Data exposure

13. **Select only the fields you need.** Server components serialize props into the page; passing a full database object to a client component can leak fields (token hashes, emails, assignment IDs).
14. **No cross-user caching of personal data.** With `cacheComponents` / `"use cache"`, any cached function must not return data that depends on who is asking unless the cache key includes that identity, and assignment data must never be cached in a shared cache.
15. Error responses are generic for the client; details go to server logs without tokens or personal data.
16. Secrets live in environment variables, are read only in server code (`import "server-only"`), and never use the `NEXT_PUBLIC_` prefix. `.env` files are never committed; `.env.example` contains no real values.

### Input and output

17. **Validate every input on the server** with a schema (zod): types, lengths, formats. Client validation is a UX nicety only.
18. **No raw HTML rendering of user content.** No `dangerouslySetInnerHTML` with user data.
19. **User-provided URLs** (wish list links) accept only `http:` and `https:`, are rendered with `rel="noopener noreferrer"` and `target="_blank"`, and are never fetched by the server (no SSRF).
20. Database access goes through Prisma's parameterized queries. Raw SQL (`$queryRaw`) only with tagged templates, never string concatenation (`$queryRawUnsafe` is forbidden).

### Abuse and transport

21. **Rate limiting** on token lookups, authentication and any endpoint that creates data.
22. **Security headers** on every response: `Content-Security-Policy` (no `unsafe-eval`; nonces where inline scripts are needed), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`.
23. Cookies: `HttpOnly`, `Secure`, `SameSite=Lax` or stricter.
24. Mutations from custom route handlers check the `Origin` header (server actions already do).

### Privacy (GDPR)

25. **Data minimization**: only a name is required for participants; email is optional.
26. An organizer can delete a draw, and deletion removes all its participants, assignments, wish lists, audit events and push subscriptions.
27. No third-party trackers or analytics that receive personal data. Fonts and assets are self-hosted.

### Supply chain and infrastructure

28. New dependencies need a reason in the PR. Prefer well-maintained, widely used packages. The lockfile is committed and CI installs with `--frozen-lockfile`.
29. `pnpm audit` runs in CI; known high/critical vulnerabilities block merging.
30. Containers run as a non-root user; the database is not exposed outside the Docker network; the app is reachable only through the Cloudflare Tunnel.
31. GitHub Actions use pinned action versions and the minimum `permissions` they need.

## Reporting vulnerabilities

See [`SECURITY.md`](../SECURITY.md).
