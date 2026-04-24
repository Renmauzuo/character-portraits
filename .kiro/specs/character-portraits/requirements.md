# Requirements Document

## Introduction

`character-portraits` is a TypeScript npm package for creating composable 2D fantasy character portraits using SVG vector art. Users assemble a portrait by selecting from a finite set of layered features (head, eyes, ears, nose, chin, cheeks, mouth, hair, beard, clothes, headgear, background, etc.). The package ships with programmer-art placeholder SVGs for development and testing. Racial presets (e.g. half-orc, elf) randomly select from a curated subset of features appropriate to that race. The repository is structured as a monorepo containing the core package and a standalone web application that consumes it for demonstration and testing.

## Glossary

- **Portrait**: A complete character image composed of one or more layered Feature SVGs rendered onto a Base_Head.
- **Base_Head**: The foundational SVG layer that all other features are composited on top of.
- **Feature**: A named, swappable visual element (e.g. eyes, mouth, hair, ears, beard, nose, chin, cheeks, clothes, headgear, background) represented as an SVG fragment.
- **Feature_Set**: The complete collection of available Feature variants for a given feature slot (e.g. all available mouth options).
- **Feature_Slot**: A named layer position in a Portrait. The full set of Feature_Slots is: `background`, `base-head`, `ears`, `nose`, `chin`, `cheeks`, `neck`, `hair-back`, `eye-color`, `eyes`, `mouth`, `hair-front`, `beard`, `hair-color`, `clothes`, `headgear`.
- **Variant**: A single selectable option within a Feature_Slot (e.g. `smile`, `frown` within the `mouth` slot).
- **Racial_Preset**: A named configuration that constrains random feature selection to variants appropriate for a given fantasy race (e.g. `half-orc`, `elf`).
- **Portrait_Config**: A plain data object describing the selected Variant for each Feature_Slot, fully describing a Portrait.
- **Renderer**: The component responsible for compositing Feature SVGs into a final SVG document.
- **Placeholder_Art**: Programmer-drawn SVG assets included in the package for development and testing purposes.
- **Standalone_Site**: A web application in the monorepo that imports the package and provides a UI for building and previewing Portraits.
- **Package**: The `character-portraits` npm package containing all core logic, types, and Placeholder_Art assets.
- **`background`**: A Feature_Slot providing the backdrop rendered behind all other layers (e.g. `background-default`, `background-tavern`).
- **`nose`**: A Feature_Slot for the nose shape rendered on the Base_Head (e.g. `nose-default`, `nose-broad`).
- **`chin`**: A Feature_Slot for the chin shape rendered on the Base_Head (e.g. `chin-default`, `chin-strong`).
- **`cheeks`**: A Feature_Slot for cheek definition rendered on the Base_Head (e.g. `cheeks-default`, `cheeks-high`).
- **`eye-color`**: A Feature_Slot providing a color overlay or tint applied to the eyes layer (e.g. `eye-color-brown`, `eye-color-blue`).
- **`hair-color`**: A Feature_Slot providing a color overlay or tint applied to all hair layers (e.g. `hair-color-brown`, `hair-color-blonde`).
- **`headgear`**: A Feature_Slot for hats, helms, circlets, and other head coverings worn above the hair (e.g. `headgear-none`, `headgear-circlet`).
- **`clothes`**: A Feature_Slot for the clothing or armour layer rendered below the head (e.g. `clothes-simple`, `clothes-armor`).
- **`hair-back`**: The back portion of the hair layer, rendered behind the Base_Head and face features.
- **`hair-front`**: The front portion of the hair layer, rendered in front of the face features.

---

## Requirements

### Requirement 1: SVG Portrait Composition

**User Story:** As a developer, I want to compose a character portrait from layered SVG features, so that I can programmatically generate scalable character images.

#### Acceptance Criteria

1. THE Renderer SHALL accept a Portrait_Config and produce a single valid SVG document.
2. THE Renderer SHALL composite Feature layers in the following z-order (bottom to top): `background`, `base-head`, `ears`, `nose`, `chin`, `cheeks`, `neck`, `hair-back`, `eye-color`, `eyes`, `mouth`, `hair-front`, `beard`, `hair-color`, `clothes`, `headgear`.
3. WHEN a Feature_Slot is omitted from the Portrait_Config, THE Renderer SHALL render that slot as empty (no element for that layer).
4. THE Renderer SHALL produce SVG output that scales without quality loss at any viewport size.
5. THE Package SHALL export the Renderer as a named TypeScript export with full type definitions.

---

### Requirement 2: Feature Registry

**User Story:** As a developer, I want to query available features and their variants, so that I can build UI controls and validate Portrait configurations.

#### Acceptance Criteria

1. THE Package SHALL provide a Feature_Registry that maps each Feature_Slot name to its available Variants.
2. WHEN a developer queries the Feature_Registry for a Feature_Slot, THE Feature_Registry SHALL return an array of Variant descriptors, each containing a unique `id`, a human-readable `label`, and the SVG fragment string.
3. THE Package SHALL export the Feature_Registry as a named TypeScript export.
4. IF a Variant `id` referenced in a Portrait_Config does not exist in the Feature_Registry, THEN THE Renderer SHALL throw a descriptive error identifying the unknown Variant `id` and the Feature_Slot.

---

### Requirement 3: Racial Presets

**User Story:** As a developer, I want to generate a random portrait for a given fantasy race, so that I can quickly produce thematically appropriate characters.

#### Acceptance Criteria

1. THE Package SHALL provide a `generatePreset` function that accepts a race name string and returns a Portrait_Config.
2. WHEN `generatePreset` is called with a valid race name, THE `generatePreset` function SHALL randomly select one Variant per Feature_Slot from the subset of Variants designated for that race.
3. WHEN `generatePreset` is called with the same race name on multiple invocations, THE `generatePreset` function SHALL not be guaranteed to return the same Portrait_Config (i.e. selection is randomised).
4. IF `generatePreset` is called with an unrecognised race name, THEN THE `generatePreset` function SHALL throw a descriptive error listing the valid race names.
5. THE Package SHALL ship with at least the following Racial_Presets: `human`, `elf`, `half-orc`, `dwarf`.
6. THE Package SHALL export the list of valid race names as a named TypeScript constant so consumers can enumerate available presets.
7. THE `human` Racial_Preset SHALL designate `beard-none` as the only Variant for the `beard` Feature_Slot.
8. THE `elf` Racial_Preset SHALL designate `beard-none` as the only Variant for the `beard` Feature_Slot.
9. THE `half-orc` Racial_Preset SHALL designate both `beard-none` and `beard-full` as valid Variants for the `beard` Feature_Slot.
10. THE `dwarf` Racial_Preset SHALL designate `beard-full` as the only Variant for the `beard` Feature_Slot.
11. THE `elf` Racial_Preset SHALL designate `ears-pointed` as the only Variant for the `ears` Feature_Slot.
12. THE `human` Racial_Preset SHALL designate `ears-human` as the only Variant for the `ears` Feature_Slot.
13. THE `dwarf` Racial_Preset SHALL designate `ears-human` as the only Variant for the `ears` Feature_Slot.
14. THE `half-orc` Racial_Preset SHALL designate `nose-broad` as the only Variant for the `nose` Feature_Slot.
15. THE `half-orc` Racial_Preset SHALL designate `chin-strong` as the only Variant for the `chin` Feature_Slot.
16. THE `elf` Racial_Preset SHALL designate `cheeks-high` as the only Variant for the `cheeks` Feature_Slot.
17. THE `dwarf` Racial_Preset SHALL designate `headgear-none` as the only Variant for the `headgear` Feature_Slot.
18. THE `elf` Racial_Preset SHALL designate `headgear-none` as the only Variant for the `headgear` Feature_Slot.

---

### Requirement 4: Placeholder Art Assets

**User Story:** As a developer, I want programmer-art placeholder SVGs bundled with the package, so that I can develop and test without waiting for final artwork.

#### Acceptance Criteria

1. THE Package SHALL include Placeholder_Art SVGs for the following Feature_Slots: `background`, `base-head`, `ears`, `nose`, `chin`, `cheeks`, `eye-color`, `eyes`, `mouth`, `hair-back`, `hair-front`, `beard`, `hair-color`, `clothes`, `headgear`.
2. THE `eyes` Feature_Slot SHALL include at least two Placeholder_Art Variants: `eyes-open` and `eyes-closed`.
3. THE `mouth` Feature_Slot SHALL include at least two Placeholder_Art Variants: `mouth-smile` and `mouth-frown`.
4. THE `hair-back` Feature_Slot SHALL include at least two Placeholder_Art Variants: `hair-back-short` and `hair-back-long`.
5. THE `hair-front` Feature_Slot SHALL include at least two Placeholder_Art Variants: `hair-front-short` and `hair-front-long`.
6. THE `ears` Feature_Slot SHALL include at least two Placeholder_Art Variants: `ears-human` and `ears-pointed`.
7. THE `beard` Feature_Slot SHALL include at least two Placeholder_Art Variants: `beard-none` and `beard-full`.
8. THE `nose` Feature_Slot SHALL include at least two Placeholder_Art Variants: `nose-default` and `nose-broad`.
9. THE `chin` Feature_Slot SHALL include at least two Placeholder_Art Variants: `chin-default` and `chin-strong`.
10. THE `cheeks` Feature_Slot SHALL include at least two Placeholder_Art Variants: `cheeks-default` and `cheeks-high`.
11. THE `eye-color` Feature_Slot SHALL include at least two Placeholder_Art Variants: `eye-color-brown` and `eye-color-blue`.
12. THE `hair-color` Feature_Slot SHALL include at least two Placeholder_Art Variants: `hair-color-brown` and `hair-color-blonde`.
13. THE `headgear` Feature_Slot SHALL include at least two Placeholder_Art Variants: `headgear-none` and `headgear-circlet`.
14. THE `clothes` Feature_Slot SHALL include at least two Placeholder_Art Variants: `clothes-simple` and `clothes-armor`.
15. THE `background` Feature_Slot SHALL include at least two Placeholder_Art Variants: `background-default` and `background-tavern`.
16. WHEN the Package is installed, THE Placeholder_Art SVGs SHALL be accessible to the Renderer without any additional configuration by the consumer.
17. THE Placeholder_Art SVGs SHALL be valid SVG fragments (no `<svg>` root element) suitable for inline compositing by the Renderer.

---

### Requirement 5: Portrait Configuration Serialisation

**User Story:** As a developer, I want to serialise and deserialise Portrait configurations, so that I can save, share, and restore character portraits.

#### Acceptance Criteria

1. THE Package SHALL provide a `serialisePortrait` function that accepts a Portrait_Config and returns a JSON string.
2. THE Package SHALL provide a `deserialisePortrait` function that accepts a JSON string and returns a Portrait_Config.
3. FOR ALL valid Portrait_Config objects, calling `deserialisePortrait(serialisePortrait(config))` SHALL return a Portrait_Config equivalent to the original (round-trip property).
4. IF `deserialisePortrait` receives a JSON string that does not conform to the Portrait_Config schema, THEN THE `deserialisePortrait` function SHALL throw a descriptive validation error.

---

### Requirement 6: TypeScript Types and Public API

**User Story:** As a developer, I want well-typed exports from the package, so that I can use the package safely in TypeScript projects.

#### Acceptance Criteria

1. THE Package SHALL export TypeScript types for `Portrait_Config`, `FeatureSlot`, `Variant`, and `RaceName`.
2. THE Package SHALL ship with a declaration file (`.d.ts`) generated from source TypeScript.
3. WHEN the Package is consumed in a TypeScript project, THE compiler SHALL not produce type errors for correct usage of any exported function or type.
4. THE Package SHALL declare an `exports` field in `package.json` that exposes both ESM and CJS entry points.

> **Note:** The Package does NOT include image format conversion utilities (e.g. SVG-to-PNG export). Exporting a Portrait to raster or other formats is the responsibility of the consuming application.

---

### Requirement 7: Monorepo Structure

**User Story:** As a developer, I want the package and standalone site to coexist in a single repository, so that I can develop and test them together without publishing to npm.

#### Acceptance Criteria

1. THE Repository SHALL contain a `packages/character-portraits` workspace for the core Package.
2. THE Repository SHALL contain an `apps/site` workspace for the Standalone_Site.
3. THE `apps/site` workspace SHALL declare `character-portraits` as a local workspace dependency.
4. WHEN a developer runs the root-level build command, THE build system SHALL build both the Package and the Standalone_Site.
5. THE Repository SHALL use a single `package.json` at the root to define workspaces and shared dev tooling using npm workspaces.

---

### Requirement 8: Standalone Site

**User Story:** As a developer, I want a standalone web application in the repo, so that I can visually test and demonstrate the character portrait package.

#### Acceptance Criteria

1. THE Standalone_Site SHALL render a live preview of the current Portrait using the Package's Renderer.
2. THE Standalone_Site SHALL provide left and right arrow buttons for each Feature_Slot, allowing the user to cycle through available Variants for that slot.
3. WHEN a Feature_Slot control is displayed, THE Standalone_Site SHALL show a counter in the format `{current}/{total}` (e.g. `3/13`) indicating the currently selected Variant index and the total number of Variants for that slot.
4. THE Standalone_Site SHALL provide a control for selecting a Racial_Preset and applying a randomly generated Portrait_Config.
5. WHEN a Variant selection changes, THE Standalone_Site SHALL update the Portrait preview without a full page reload.
6. THE Standalone_Site SHALL display the current Portrait_Config as a JSON string for developer inspection.
7. THE Standalone_Site SHALL be buildable as a static site suitable for local development and hosting.
8. THE Standalone_Site SHALL be implemented using plain HTML and vanilla TypeScript with no frontend framework dependency.
9. THE Standalone_Site SHALL provide a "Download PNG" button that exports the current Portrait as a PNG image file.
10. WHEN the user clicks "Download PNG", THE Standalone_Site SHALL render the current Portrait SVG to an HTML Canvas element, convert it to a PNG using the canvas `toDataURL('image/png')` API, and trigger a file download in the browser.
11. THE Standalone_Site SHALL allow the user to specify the pixel dimensions (width and height) for the exported PNG, defaulting to 512×512 pixels.
