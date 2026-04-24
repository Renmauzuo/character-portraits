# character-portraits

A TypeScript library for composing 2D fantasy character portraits from layered SVG fragments. Pick a variant for each of 16 feature slots and the renderer composites them into a single scalable SVG document.

Ships with programmer-art placeholder SVGs so everything works out of the box.

## Install

```bash
npm install character-portraits
```

## Quick Start

```typescript
import {
  featureRegistry,
  generatePreset,
  renderPortrait,
} from 'character-portraits';

// Generate a random dwarf portrait
const config = generatePreset('dwarf');

// Render to an SVG string
const svg = renderPortrait(config, featureRegistry);

// Inject into the DOM
document.getElementById('portrait').innerHTML = svg;
```

## API

### `renderPortrait(config, registry)`

Composites a `PortraitConfig` into a single SVG document string. Each feature slot is wrapped in a `<g data-slot="...">` element in z-order.

```typescript
function renderPortrait(config: PortraitConfig, registry: FeatureRegistry): string;
```

### `generatePreset(race)`

Returns a randomly generated `PortraitConfig` constrained to variants appropriate for the given race. Available races: `human`, `elf`, `half-orc`, `dwarf`.

```typescript
function generatePreset(race: RaceName | string): PortraitConfig;
```

### `serialisePortrait(config)` / `deserialisePortrait(json)`

Convert a `PortraitConfig` to and from a JSON string. `deserialisePortrait` validates the input and throws on invalid data.

```typescript
function serialisePortrait(config: PortraitConfig): string;
function deserialisePortrait(json: string): PortraitConfig;
```

### `featureRegistry`

A singleton mapping each `FeatureSlot` to its available `VariantDescriptor[]` array. Use it to enumerate available options for UI controls.

```typescript
const featureRegistry: FeatureRegistry;
// featureRegistry['eyes'] → [{ id: 'eyes-open', label: 'Open', svg: '...' }, ...]
```

### `FEATURE_SLOT_ORDER`

The 16 feature slots in z-order (bottom to top):

`background` · `base-head` · `ears` · `nose` · `chin` · `cheeks` · `neck` · `hair-back` · `eye-color` · `eyes` · `mouth` · `hair-front` · `beard` · `hair-color` · `clothes` · `headgear`

### `RACE_NAMES`

Available racial presets: `human` · `elf` · `half-orc` · `dwarf`

## Types

| Type | Description |
|---|---|
| `PortraitConfig` | `Partial<Record<FeatureSlot, string>>` — maps slots to variant ids |
| `FeatureSlot` | Union of the 16 slot name strings |
| `VariantDescriptor` | `{ id: string; label: string; svg: string }` |
| `FeatureRegistry` | `Record<FeatureSlot, VariantDescriptor[]>` |
| `RaceName` | `'human' \| 'elf' \| 'half-orc' \| 'dwarf'` |

## License

See [LICENSE](https://github.com/renmauzuo/character-portraits/blob/main/LICENSE) for details.
