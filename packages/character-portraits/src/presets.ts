import type { RaceName, FeatureSlot, PortraitConfig } from './types';
import { RACE_NAMES, FEATURE_SLOT_ORDER } from './types';
import { featureRegistry } from './registry';

/**
 * Racial preset constraints. Only slots with restricted variant lists
 * are specified; slots not listed fall back to all registry variants.
 */
export const PRESETS: Record<RaceName, Partial<Record<FeatureSlot, string[]>>> = {
  human: {
    beard: ['beard-none'],
    ears: ['ears-human'],
    nose: ['nose-default', 'nose-broad'],
    chin: ['chin-default', 'chin-strong'],
    cheeks: ['cheeks-default', 'cheeks-high'],
    // headgear: all variants (no constraint)
  },
  elf: {
    beard: ['beard-none'],
    ears: ['ears-pointed'],
    nose: ['nose-default'],
    chin: ['chin-default'],
    cheeks: ['cheeks-high'],
    headgear: ['headgear-none'],
  },
  'half-orc': {
    beard: ['beard-none', 'beard-full'],
    ears: ['ears-human', 'ears-pointed'],
    nose: ['nose-broad'],
    chin: ['chin-strong'],
    cheeks: ['cheeks-default'],
    // headgear: all variants (no constraint)
  },
  dwarf: {
    beard: ['beard-full'],
    ears: ['ears-human'],
    nose: ['nose-default', 'nose-broad'],
    chin: ['chin-default', 'chin-strong'],
    cheeks: ['cheeks-default', 'cheeks-high'],
    headgear: ['headgear-none'],
  },
};

/**
 * Generates a random PortraitConfig constrained to variants
 * appropriate for the given fantasy race.
 *
 * @throws Error if the race name is not recognised
 */
export function generatePreset(race: RaceName | string): PortraitConfig {
  if (!RACE_NAMES.includes(race as RaceName)) {
    throw new Error(
      `Unknown race "${race}". Valid races: ${RACE_NAMES.join(', ')}`
    );
  }

  const preset = PRESETS[race as RaceName];
  const config: PortraitConfig = {};

  for (const slot of FEATURE_SLOT_ORDER) {
    const allowed =
      preset[slot] ?? featureRegistry[slot].map((v) => v.id);
    config[slot] = allowed[Math.floor(Math.random() * allowed.length)];
  }

  return config;
}

export { RACE_NAMES } from './types';
