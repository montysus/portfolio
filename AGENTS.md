# Repository Guidelines

Montyforge public site: Next.js 16 (App Router), static, plain CSS. No database and no server of our own.

## Structure

- `content/projects/<slug>.json`: one card per published project. It is validated at build time; an incomplete card stops the build.
- `app/` routes, `components/` UI, `lib/content.ts` the card model and its rules, `config/montyforge.ts` contact and links.
- `diseno/tokens.css` and `diseno/marca/`: the single source of colour, type, radius and motion. `app/globals.css` imports it.
- `public/p/<slug>/`: media of each project, already resized and without metadata.
- `scripts/github.mjs`: refreshes `content/github.json` before each build and keeps the last copy if GitHub fails.
- `scripts/publicar.mjs`: applies or withdraws a package prepared by the publisher (card plus media). It only touches files it created.

This repository is public. Drafts, private material and anything about private infrastructure never go in it.

## Commands

- `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`.
- `pnpm build` and `pnpm lint` must pass before merging. `main` is production.

## Style

TypeScript, PascalCase components, kebab-case routes, `@/*` imports. English for everything visible on the site.
Black, white and greys only; animate only `transform` and `opacity`; everything must be readable without JavaScript.

Commit subjects are short and imperative.
