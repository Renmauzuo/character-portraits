# Character Portraits

A TypeScript library for composing 2D fantasy character portraits from layered SVG fragments. Pick a variant for each feature slot — eyes, hair, ears, beard, clothes, and more — and the renderer composites them into a single scalable SVG.

**[Live Demo](https://renmauzuo.github.io/character-portraits/)**

## Features

- **16 composable feature slots** layered in a fixed z-order (background, head, ears, nose, chin, cheeks, neck, hair, eyes, mouth, beard, clothes, headgear, and color overlays)
- **Racial presets** for human, elf, half-orc, and dwarf — each constrains random variant selection to thematically appropriate options
- **Serialisation** — save and restore portrait configurations as JSON
- **Fully typed** — ships with TypeScript declarations and exports both ESM and CJS
- **Placeholder art** — programmer-art SVGs included so everything works out of the box

## Project Structure

This is an npm workspaces monorepo with two packages:

| Workspace | Path | Description |
|---|---|---|
| `character-portraits` | `packages/character-portraits` | Core library: types, registry, renderer, presets, serialisation |
| `site` | `apps/site` | Standalone demo app (plain HTML + vanilla TypeScript) |

## Quick Start

```bash
# Install dependencies
npm install

# Build everything
npm run build

# Start the dev server for the demo site
npm run dev
```

## Using the Library

```typescript
import {
  featureRegistry,
  generatePreset,
  renderPortrait,
  serialisePortrait,
} from 'character-portraits';

// Generate a random elf portrait
const config = generatePreset('elf');

// Render to an SVG string
const svg = renderPortrait(config, featureRegistry);

// Serialise for storage
const json = serialisePortrait(config);
```

## Running Tests

```bash
# All tests
npm test --workspaces

# Package tests only
npm test -w packages/character-portraits

# Site tests only
npm test -w apps/site
```

## License

See [LICENSE](LICENSE) for details.
