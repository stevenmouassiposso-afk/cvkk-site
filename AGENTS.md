## Application structure

- Keep shared navigation and footer in the root layout and individual public content pages in leaf routes, so every menu destination has its own metadata and working URL.
- Centralize site-wide styles in the semantic design system and reusable content in shared modules to maintain consistent presentation across pages.
- Keep confirmed map statistics in the shared content module so unverified counts cannot reappear through separate map markup.
- Media live in public/media; src/assets/*.asset.json point to them (url field).
- Load the interactive Leaflet map only after hydration to avoid browser-only imports during server rendering.
- The contact form prepares an email in the visitor’s mail application; do not claim server delivery without a connected email service.
- Store editorial articles and document metadata in the shared publications table, with private Storage files readable publicly only when attached to published records; this keeps drafts inaccessible.
- Restrict editorial mutations to a verified user_roles admin and use authenticated server functions; account registration never grants publication privileges.
- Keep assistant thread IDs in authenticated page URLs and persist UIMessage parts under owner-scoped RLS; only the authenticated streaming handler can generate and save answers.
- Ground assistant answers in the public-page content snapshot and current published publication bodies, never drafts or private files; refresh the snapshot when public-page facts change.
- Adapt AI Gateway Chat Completions stream events (src/lib/ai.server.ts, OIDC auth on Vercel) to AI SDK UI streams and save assistant messages only after successful completion so interrupted output is never treated as a finished answer.
- The public /questions assistant is stateless (no sign-in, nothing stored) via /api/public/ask; it caps history and question size since anyone can call it.
