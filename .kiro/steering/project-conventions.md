# Project Conventions

## Monorepo Structure

This is an npm workspaces monorepo with two packages:

- `packages/character-portraits` — core TypeScript library (types, registry, renderer, presets, serialisation)
- `apps/site` — standalone demo app (plain HTML + vanilla TypeScript, built with Vite)

## Commands

| Command | Description |
|---|---|
| `npm install` | Install all workspace dependencies |
| `npm run build` | Build all workspaces |
| `npm run build:pkg` | Build the core package only |
| `npm run build:site` | Build the site only |
| `npm run dev` | Start the Vite dev server for the site |
| `npm test --workspaces` | Run all tests |
| `npm test -w packages/character-portraits` | Run package tests |
| `npm test -w apps/site` | Run site tests |
| `npm run typecheck --workspaces --if-present` | Type-check all workspaces |

## Build Tools

- **Package**: tsup (ESM + CJS + DTS), SVG files inlined as strings via `loader: { '.svg': 'text' }`
- **Site**: Vite (dev server + static build)
- **Tests**: Vitest + fast-check for property-based tests
- **TypeScript**: Strict mode, bundler module resolution

## Testing Patterns

- Unit tests live alongside source files as `*.test.ts`
- Property-based tests use fast-check with `{ numRuns: 100 }` minimum
- Property tests are tagged with `// Feature: character-portraits, Property N: <description>`
- Package tests run in Node environment; site tests run in jsdom environment

## Deployment

- **Site**: Auto-deploys to GitHub Pages on push to `main` via `.github/workflows/deploy.yml`
- **Package**: Publishes to npm on GitHub release via `.github/workflows/publish.yml` (uses npm provenance + trusted publisher)
- Release tags set the package version automatically via `npm version $tag --no-git-tag-version`
