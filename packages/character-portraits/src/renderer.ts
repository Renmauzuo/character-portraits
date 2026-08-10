import type { PortraitConfig, FeatureRegistry } from './types';
import { FEATURE_SLOT_ORDER } from './types';

/**
 * Composites a PortraitConfig into a single SVG document string.
 * Iterates slots in z-order, skipping absent ones, and wraps each
 * variant's SVG fragment in a `<g data-slot="…">` group.
 *
 * @throws {TypeError} if config is null or undefined
 * @throws {Error} if a variant id in config is not found in the registry
 */
export function renderPortrait(
  config: PortraitConfig,
  registry: FeatureRegistry,
): string {
  if (config == null) {
    throw new TypeError('config must be a PortraitConfig object');
  }

  const fragments: string[] = [];

  for (const slot of FEATURE_SLOT_ORDER) {
    const variantId = config[slot];
    if (variantId === undefined) continue;

    const descriptors = registry[slot];
    const descriptor = descriptors.find((d) => d.id === variantId);

    if (descriptor === undefined) {
      throw new Error(`Unknown variant "${variantId}" for slot "${slot}"`);
    }

    // Skip variants with no SVG content (e.g. beard-none, headgear-none)
    if (descriptor.svg) {
      fragments.push(`<g data-slot="${slot}">${descriptor.svg}</g>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="100%" height="100%">${fragments.join('')}</svg>`;
}
