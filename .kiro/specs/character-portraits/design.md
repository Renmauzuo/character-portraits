# Design Document: character-portraits

## Overview

`character-portraits` is a TypeScript library for composing 2D fantasy character portraits from layered SVG fragments. A portrait is assembled by selecting one *Variant* per *Feature Slot* from a registry of available options; the Renderer composites those fragments into a single valid SVG document in a fixed z-order.

The repository is a **npm workspaces monorepo** with two members:

| Workspace | Path | Purpose |
|---|---|---|
| `character-portraits` | `packages/character-portraits` | Core library: types, registry, renderer, presets, serialisation |
| `site` | `apps/site` | Standalone demo/test app: plain HTML + vanilla TypeScript |

The package ships with programmer-art placeholder SVGs so the full pipeline works out of the box without final artwork. Racial presets constrain random variant selection to thematically appropriate subsets.

---

## Architecture

### High-level component diagram

```mermaid
graph TD
    subgraph "packages/character-portraits"
        Types["types.ts\n(PortraitConfig, FeatureSlot,\nVariant, RaceName)"]
        Registry["registry.ts\n(FeatureRegistry)"]
        Assets["assets/\n(placeholder SVG fragments)"]
        Renderer["renderer.ts\n(renderPortrait)"]
        Presets["presets.ts\n(generatePreset, RACE_NAMES)"]
        Serialise["serialise.ts\n(serialisePortrait,\ndeserialisePortrait)"]
        Index["index.ts\n(public API re-exports)"]
    end

    subgraph "apps/site"
        HTML["index.html"]
        AppTS["app.ts\n(event wiring, state)"]
        UIControls["controls.ts\n(slot controls, counter)"]
        Preview["preview.ts\n(SVG preview update)"]
        Export["export.ts\n(PNG download)"]
    end

    Assets --> Registry
    Types --> Registry
    Types --> Renderer
    Registry --> Renderer
    Registry --> Presets
    Types --> Presets
    Types --> Serialise
    Renderer --> Index
    Registry --> Index
    Presets --> Index
    Serialise --> Index
    Types --> Index

    Index --> AppTS
    AppTS --> UIControls
    AppTS --> Preview
    AppTS --> Export
```

### Data flow

1. **Registry** loads all placeholder SVG fragments at build time and exposes them keyed by slot name.
2. **App state** holds a `PortraitConfig` (one variant id per slot).
3. When the user changes a variant, the app updates state and calls `renderPortrait(config, registry)`.
4. The renderer walks the fixed z-order array, looks up each variant's SVG fragment, and wraps them in a root `<svg>` element.
5. The resulting SVG string is injected into the preview `<div>`.
6. For PNG export, the SVG is drawn onto a `<canvas>` and `toDataURL` triggers a download.

---

## Components and Interfaces

### Package public API (`packages/character-portraits/src/index.ts`)

```typescript
// Types
export type { PortraitConfig, FeatureSlot, Variant, VariantDescriptor, RaceName };

// Registry
export { featureRegistry } from './registry';
export type { FeatureRegistry } from './registry';

// Renderer
export { renderPortrait } from './renderer';

// Presets
export { generatePreset, RACE_NAMES } from './presets';

// Serialisation
export { serialisePortrait, deserialisePortrait } from './serialise';
```

### Renderer interface

```typescript
/**
 * Composites a PortraitConfig into a single SVG document string.
 * Throws if any variant id in config is not found in the registry.
 */
function renderPortrait(
  config: PortraitConfig,
  registry: FeatureRegistry
): string;
```

The renderer iterates `FEATURE_SLOT_ORDER` (the canonical z-order array), skips slots absent from `config`, and wraps the collected fragments in:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
  <!-- fragments injected here in z-order -->
</svg>
```

The `viewBox` is fixed at `200×200` user units; all placeholder art is drawn within this coordinate space.

### Feature Registry interface

```typescript
type VariantDescriptor = {
  id: string;       // e.g. "eyes-open"
  label: string;    // e.g. "Open"
  svg: string;      // SVG fragment (no <svg> root)
};

type FeatureRegistry = Record<FeatureSlot, VariantDescriptor[]>;

// Singleton exported from the package
const featureRegistry: FeatureRegistry;
```

### Presets interface

```typescript
const RACE_NAMES = ['human', 'elf', 'half-orc', 'dwarf'] as const;
type RaceName = typeof RACE_NAMES[number];

/**
 * Returns a randomly generated PortraitConfig constrained to
 * variants appropriate for the given race.
 * Throws a descriptive error for unrecognised race names.
 */
function generatePreset(race: RaceName | string): PortraitConfig;
```

### Serialisation interface

```typescript
function serialisePortrait(config: PortraitConfig): string;   // → JSON
function deserialisePortrait(json: string): PortraitConfig;   // throws on invalid schema
```

### Standalone site modules

| Module | Responsibility |
|---|---|
| `app.ts` | Owns mutable `AppState`, wires DOM events, orchestrates updates |
| `controls.ts` | Renders per-slot `←  3/13  →` controls; emits slot-change events |
| `preview.ts` | Calls `renderPortrait` and injects SVG into `#portrait-preview` |
| `export.ts` | Handles "Download PNG": SVG → Canvas → `toDataURL` → `<a download>` |

---

## Data Models

### `FeatureSlot`

The 16 named layer positions, in z-order (bottom → top):

```typescript
const FEATURE_SLOT_ORDER = [
  'background',
  'base-head',
  'ears',
  'nose',
  'chin',
  'cheeks',
  'neck',
  'hair-back',
  'eye-color',
  'eyes',
  'mouth',
  'hair-front',
  'beard',
  'hair-color',
  'clothes',
  'headgear',
] as const;

type FeatureSlot = typeof FEATURE_SLOT_ORDER[number];
```

### `Variant` / `VariantDescriptor`

```typescript
/** Lightweight reference stored in a PortraitConfig */
type Variant = {
  slotId: FeatureSlot;
  variantId: string;   // e.g. "eyes-open"
};

/** Full descriptor stored in the FeatureRegistry */
type VariantDescriptor = {
  id: string;
  label: string;
  svg: string;         // SVG fragment, no <svg> root element
};
```

### `PortraitConfig`

A plain, serialisable object mapping each slot to the chosen variant id. Slots may be omitted (treated as empty by the renderer).

```typescript
type PortraitConfig = Partial<Record<FeatureSlot, string>>;

// Example:
const config: PortraitConfig = {
  background:  'background-default',
  'base-head': 'base-head-default',
  ears:        'ears-human',
  eyes:        'eyes-open',
  mouth:       'mouth-smile',
  beard:       'beard-none',
  clothes:     'clothes-simple',
};
```

### `RaceName`

```typescript
type RaceName = 'human' | 'elf' | 'half-orc' | 'dwarf';
```

### Racial preset table

Each preset maps every slot to an allowed variant list. `generatePreset` picks one at random per slot.

| Slot | human | elf | half-orc | dwarf |
|---|---|---|---|---|
| `beard` | `beard-none` | `beard-none` | `beard-none`, `beard-full` | `beard-full` |
| `ears` | `ears-human` | `ears-pointed` | `ears-human`, `ears-pointed` | `ears-human` |
| `nose` | `nose-default`, `nose-broad` | `nose-default` | `nose-broad` | `nose-default`, `nose-broad` |
| `chin` | `chin-default`, `chin-strong` | `chin-default` | `chin-strong` | `chin-default`, `chin-strong` |
| `cheeks` | `cheeks-default`, `cheeks-high` | `cheeks-high` | `cheeks-default` | `cheeks-default`, `cheeks-high` |
| `headgear` | all variants | `headgear-none` | all variants | `headgear-none` |
| all other slots | all variants | all variants | all variants | all variants |

---

## Feature Registry Design

### Storage

The registry is a static TypeScript module (`registry.ts`) that imports all placeholder SVG files as raw strings at build time (via the bundler's asset-import mechanism). Each slot's variants are declared as an array of `VariantDescriptor` objects.

```
packages/character-portraits/src/
  registry.ts          ← builds FeatureRegistry from imported SVG strings
  assets/
    background/
      background-default.svg
      background-tavern.svg
    base-head/
      base-head-default.svg
    ears/
      ears-human.svg
      ears-pointed.svg
    eyes/
      eyes-open.svg
      eyes-closed.svg
    mouth/
      mouth-smile.svg
      mouth-frown.svg
    ... (one sub-folder per slot)
```

### Build-time import strategy

TypeScript + `tsup` (esbuild under the hood) supports `?raw` or inline asset imports. For maximum compatibility the SVG content is embedded directly as TypeScript string literals in the registry module rather than relying on bundler-specific import syntax. This keeps the package self-contained and avoids consumers needing special loader configuration.

```typescript
// registry.ts (illustrative)
import backgroundDefault from './assets/background/background-default.svg?raw';
// ... or, for pure-TS approach:
const backgroundDefault = `<rect ... />`;  // inlined at build time
```

The recommended approach is to keep each SVG fragment in its own `.svg` file and use `tsup`'s `--loader` option to inline them as strings. This keeps art assets editable as real SVG files while producing a zero-dependency package.

### Query API

```typescript
// Get all variants for a slot
featureRegistry['eyes']  // → VariantDescriptor[]

// Look up a specific variant
featureRegistry['eyes'].find(v => v.id === 'eyes-open')
```

---

## Renderer Design

### Algorithm

```
function renderPortrait(config, registry):
  fragments = []
  for slot in FEATURE_SLOT_ORDER:
    variantId = config[slot]
    if variantId is undefined: continue   // slot omitted → skip
    descriptors = registry[slot]
    descriptor = descriptors.find(d => d.id === variantId)
    if descriptor is undefined:
      throw Error(`Unknown variant "${variantId}" for slot "${slot}"`)
    fragments.push(`<g data-slot="${slot}">${descriptor.svg}</g>`)
  return wrapInSvgRoot(fragments)
```

### SVG root wrapper

```xml
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 200 200"
  width="100%"
  height="100%"
>
  <g data-slot="background">...</g>
  <g data-slot="base-head">...</g>
  ...
</svg>
```

- `viewBox="0 0 200 200"` — fixed coordinate space; scales to any display size.
- `width="100%" height="100%"` — fills its container; the site controls display size via CSS.
- Each slot is wrapped in a `<g data-slot="…">` for debuggability.

### Error handling

| Condition | Behaviour |
|---|---|
| Variant id not in registry | `throw new Error('Unknown variant "X" for slot "Y"')` |
| Registry slot has no variants | Treated as empty (no fragment emitted) |
| `config` is `null`/`undefined` | `throw new TypeError('config must be a PortraitConfig object')` |

---

## Racial Preset System Design

### Data structure

```typescript
type PresetDefinition = Record<FeatureSlot, string[]>;  // allowed variant ids per slot

const PRESETS: Record<RaceName, PresetDefinition> = {
  human: { ... },
  elf:   { ... },
  'half-orc': { ... },
  dwarf: { ... },
};
```

For slots not explicitly constrained by a race, the preset definition falls back to `featureRegistry[slot].map(v => v.id)` (all available variants).

### `generatePreset` algorithm

```
function generatePreset(race):
  if race not in RACE_NAMES:
    throw Error(`Unknown race "${race}". Valid races: ${RACE_NAMES.join(', ')}`)
  preset = PRESETS[race]
  config = {}
  for slot in FEATURE_SLOT_ORDER:
    allowed = preset[slot] ?? featureRegistry[slot].map(v => v.id)
    config[slot] = randomChoice(allowed)
  return config
```

`randomChoice` uses `Math.random()` — no seeding, so repeated calls produce different results (satisfying Requirement 3.3).

---

## Serialisation / Deserialisation Design

### Format

`serialisePortrait` produces a compact JSON object:

```json
{
  "background": "background-default",
  "base-head": "base-head-default",
  "eyes": "eyes-open",
  "mouth": "mouth-smile"
}
```

Only slots present in the config are included (omitted slots remain absent).

### Validation in `deserialisePortrait`

1. `JSON.parse` — throws `SyntaxError` on malformed JSON (re-thrown with context).
2. Type guard checks:
   - Top-level value is a plain object (not array, not null).
   - Every key is a valid `FeatureSlot` string.
   - Every value is a non-empty string.
3. On failure: `throw new Error('Invalid PortraitConfig: <reason>')`.

No external validation library is used; the schema is simple enough for a hand-written type guard, keeping the package dependency-free.

---

## Placeholder Art Approach

### Coordinate system

All placeholder SVGs are drawn in a **200×200 user-unit** space. The face is centred around `(100, 100)`. Key reference points:

```
Canvas:  200 × 200 units
Face oval: cx=100, cy=105, rx=55, ry=65
Eye region: y ≈ 90–105
Mouth region: y ≈ 125–140
Ear region: x ≈ 40–60 (left), 140–160 (right)
Hair top: y ≈ 40–55
Chin bottom: y ≈ 165–175
```

### Fragment format

Each `.svg` file contains only the inner content — **no `<svg>` root element**. Example (`eyes-open.svg`):

```xml
<!-- eyes-open: two simple open eyes -->
<ellipse cx="82" cy="97" rx="8" ry="5" fill="#3a2a1a"/>
<ellipse cx="118" cy="97" rx="8" ry="5" fill="#3a2a1a"/>
```

### Color overlay slots (`eye-color`, `hair-color`)

These slots use SVG `<rect>` or `<ellipse>` elements with `fill-opacity` and `mix-blend-mode` to tint the layers beneath them:

```xml
<!-- eye-color-blue: semi-transparent blue overlay over eye region -->
<ellipse cx="82" cy="97" rx="8" ry="5"
  fill="#4a90d9" fill-opacity="0.55" style="mix-blend-mode:multiply"/>
<ellipse cx="118" cy="97" rx="8" ry="5"
  fill="#4a90d9" fill-opacity="0.55" style="mix-blend-mode:multiply"/>
```

### `headgear-none` and `beard-none`

These are **empty fragments** (zero-byte or comment-only files) representing the absence of that feature. The renderer emits an empty `<g>` for them, which is valid SVG.

---

## Build Tooling

### Package build (`packages/character-portraits`)

| Tool | Role |
|---|---|
| **TypeScript** (`tsc`) | Type checking and `.d.ts` generation |
| **tsup** | Bundles ESM + CJS outputs; inlines SVG assets via `--loader .svg=text` |

`package.json` exports field:

```json
{
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "main": "./dist/index.cjs",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts"
}
```

`tsup.config.ts`:

```typescript
import { defineConfig } from 'tsup';
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  loader: { '.svg': 'text' },  // inline SVG files as string literals
});
```

### Site build (`apps/site`)

| Tool | Role |
|---|---|
| **Vite** | Dev server + static site bundler; handles TS, asset imports |
| **TypeScript** | Type checking |

Vite is chosen for the site because it provides a fast dev server with HMR and produces an optimised static bundle. It is a dev/build dependency of `apps/site` only — not of the core package.

### Root workspace

```json
// root package.json
{
  "workspaces": ["packages/*", "apps/*"],
  "scripts": {
    "build": "npm run build --workspaces --if-present",
    "build:pkg": "npm run build -w packages/character-portraits",
    "build:site": "npm run build -w apps/site",
    "dev": "npm run dev -w apps/site",
    "typecheck": "npm run typecheck --workspaces --if-present"
  }
}
```

---

## Standalone Site Architecture

### HTML structure (`apps/site/index.html`)

```
<body>
  <div id="portrait-preview">   <!-- SVG injected here -->
  <div id="controls">
    <div class="slot-control" data-slot="background">
      <button class="prev">←</button>
      <span class="counter">1/2</span>
      <button class="next">→</button>
      <span class="slot-label">Background</span>
    </div>
    ... (one .slot-control per slot, in display order)
  </div>
  <div id="preset-controls">
    <select id="race-select">...</select>
    <button id="apply-preset">Random Preset</button>
  </div>
  <div id="config-display">
    <pre id="config-json"></pre>
  </div>
  <div id="export-controls">
    <input id="export-width"  type="number" value="512">
    <input id="export-height" type="number" value="512">
    <button id="download-png">Download PNG</button>
  </div>
</body>
```

### TypeScript module layout (`apps/site/src/`)

```
app.ts        — entry point; owns AppState, wires all events
controls.ts   — builds slot-control DOM nodes; exposes updateCounter()
preview.ts    — updatePreview(config, registry): injects SVG into #portrait-preview
export.ts     — downloadPng(svgString, width, height): canvas export + download
```

### AppState

```typescript
type AppState = {
  config: PortraitConfig;
  // Per-slot current index (for counter display)
  indices: Record<FeatureSlot, number>;
};
```

### Event handling

- **Prev/Next buttons**: `controls.ts` emits a custom `slot-change` event with `{ slot, direction }`. `app.ts` listens, updates `indices[slot]` and `config[slot]`, then calls `updatePreview` and `updateCounter`.
- **Apply Preset**: reads `#race-select` value, calls `generatePreset(race)`, updates full `AppState`, re-renders all counters and preview.
- **Download PNG**: calls `downloadPng` from `export.ts` with current SVG string and dimension inputs.

---

## PNG Export Flow (Standalone Site)

The PNG export is implemented entirely in `apps/site/src/export.ts` and uses only browser-native APIs. It is **not** part of the `character-portraits` package.

### Algorithm

```
function downloadPng(svgString, width, height):
  1. Encode SVG as a data URL:
       blob = new Blob([svgString], { type: 'image/svg+xml' })
       url  = URL.createObjectURL(blob)

  2. Draw onto canvas:
       canvas = document.createElement('canvas')
       canvas.width = width; canvas.height = height
       ctx = canvas.getContext('2d')
       img = new Image()
       img.onload = () =>
         ctx.drawImage(img, 0, 0, width, height)
         pngDataUrl = canvas.toDataURL('image/png')
         triggerDownload(pngDataUrl, 'portrait.png')
         URL.revokeObjectURL(url)
       img.src = url

  3. Trigger download:
       a = document.createElement('a')
       a.href = pngDataUrl
       a.download = 'portrait.png'
       a.click()
```

### Dimension defaults

Width and height inputs default to `512`. The user may change them before clicking "Download PNG". The canvas is sized to the user-specified dimensions; the SVG's `viewBox` ensures it scales correctly to fill the canvas.

### Limitations

- Cross-origin SVG content (external `href` images) will taint the canvas and block `toDataURL`. All placeholder art is inline, so this is not an issue for the default assets.
- The export is asynchronous (image load); the button should be disabled while the export is in progress to prevent double-clicks.

---

## Error Handling

| Location | Error condition | Behaviour |
|---|---|---|
| `renderPortrait` | Unknown variant id | `throw new Error('Unknown variant "X" for slot "Y"')` |
| `renderPortrait` | Null/undefined config | `throw new TypeError(...)` |
| `generatePreset` | Unknown race name | `throw new Error('Unknown race "X". Valid races: ...')` |
| `deserialisePortrait` | Malformed JSON | `throw new Error('Invalid PortraitConfig: malformed JSON — <original message>')` |
| `deserialisePortrait` | Invalid schema | `throw new Error('Invalid PortraitConfig: <field> is not a valid FeatureSlot')` |
| PNG export | Canvas unavailable | Log warning; no download triggered |

---

## Testing Strategy

### Unit tests (package)

- `renderer.test.ts` — specific examples: valid config produces SVG with correct slot `<g>` elements; omitted slot produces no element; unknown variant throws.
- `presets.test.ts` — each race produces a config with all required slots; constrained slots only contain allowed variants; unknown race throws.
- `serialise.test.ts` — round-trip examples; invalid JSON throws; invalid schema throws.
- `registry.test.ts` — every slot has at least one variant; every variant has `id`, `label`, `svg`.

### Property-based tests (package)

See Correctness Properties section below. Library: **fast-check** (TypeScript-native, well-maintained). Each property test runs a minimum of **100 iterations**.

Tag format: `// Feature: character-portraits, Property N: <property text>`

### Integration / smoke tests (site)

- Build succeeds and produces `dist/index.html`.
- Preview SVG updates when a slot control is clicked (Playwright or manual).

### Unit tests (site)

- `export.test.ts` — `downloadPng` calls `canvas.toDataURL` with `'image/png'`; uses jsdom mock.
- `controls.test.ts` — counter displays correct `{current}/{total}` format.


---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Property-based testing library: **fast-check** (TypeScript-native). Each property test runs a minimum of **100 iterations**.

Tag format: `// Feature: character-portraits, Property N: <property text>`

---

### Property 1: Valid config produces a valid SVG document

*For any* valid `PortraitConfig` (a subset of slots each mapped to a valid variant id from the registry), `renderPortrait` SHALL return a string that is a well-formed SVG document containing a `viewBox` attribute and the correct opening and closing `<svg>` tags.

**Validates: Requirements 1.1, 1.4**

---

### Property 2: Z-order is preserved in rendered output

*For any* valid `PortraitConfig` that populates two or more slots, the `<g data-slot="…">` elements in the rendered SVG SHALL appear in the same relative order as those slots appear in `FEATURE_SLOT_ORDER` (bottom-to-top z-order).

**Validates: Requirements 1.2**

---

### Property 3: Omitted slots produce no element in the output

*For any* valid `PortraitConfig` and any `FeatureSlot` not present in that config, the rendered SVG SHALL contain no `<g data-slot="X">` element for that slot.

**Validates: Requirements 1.3**

---

### Property 4: Every variant descriptor is structurally complete with unique ids

*For any* `FeatureSlot` in the registry and *for any* `VariantDescriptor` in that slot's array, the descriptor SHALL have a non-empty string `id`, a non-empty string `label`, and a non-empty string `svg`. Furthermore, all `id` values within a single slot SHALL be unique.

**Validates: Requirements 2.2**

---

### Property 5: Unknown variant id produces a descriptive error

*For any* `FeatureSlot` and *for any* string that is not a valid variant id for that slot, calling `renderPortrait` with a config containing that string SHALL throw an error whose message contains both the invalid variant id and the slot name.

**Validates: Requirements 2.4**

---

### Property 6: generatePreset returns only race-allowed variants

*For any* valid `RaceName`, every variant id in the `PortraitConfig` returned by `generatePreset` SHALL be a member of the allowed variant set for that race and slot as defined in the preset definition. This property subsumes all specific racial constraint requirements (beard, ears, nose, chin, cheeks, headgear constraints per race).

**Validates: Requirements 3.2, 3.7, 3.8, 3.9, 3.10, 3.11, 3.12, 3.13, 3.14, 3.15, 3.16, 3.17, 3.18**

---

### Property 7: Unknown race name produces a descriptive error listing valid races

*For any* string that is not a member of `RACE_NAMES`, calling `generatePreset` with that string SHALL throw an error whose message contains all valid race names.

**Validates: Requirements 3.4**

---

### Property 8: Serialisation round-trip preserves the Portrait_Config

*For any* valid `PortraitConfig`, calling `deserialisePortrait(serialisePortrait(config))` SHALL return a `PortraitConfig` that is deeply equal to the original.

**Validates: Requirements 5.3**

---

### Property 9: Deserialisation of invalid input throws a descriptive error

*For any* string that is not a valid serialised `PortraitConfig` (malformed JSON, wrong value types, keys that are not valid `FeatureSlot` names, or non-string values), calling `deserialisePortrait` SHALL throw an error with a message that describes the specific validation failure.

**Validates: Requirements 5.4**

---

### Property 10: Slot counter string matches the expected format

*For any* non-negative integer `index` (1-based) and positive integer `total` where `index ≤ total`, the counter display function SHALL return a string in the exact format `"{index}/{total}"` (e.g. `"3/13"`).

**Validates: Requirements 8.3**
