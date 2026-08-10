import type { RaceName, FeatureSlot, PortraitConfig } from './types';
import { RACE_NAMES, FEATURE_SLOT_ORDER } from './types';
import { featureRegistry } from './registry';

/**
 * Racial preset constraints. Only slots with restricted variant lists
 * are specified; slots not listed fall back to all registry variants.
 */
export const PRESETS: Record<RaceName, Partial<Record<FeatureSlot, string[]>>> = {
  human: {
    'horn-r': ['horn-r-none'],
    'horn-l': ['horn-l-none'],
    ears: ['ears-00', 'ears-01'],
  },
  elf: {
    'horn-r': ['horn-r-none'],
    'horn-l': ['horn-l-none'],
    ears: ['ears-02', 'ears-03'],
  },
  'half-orc': {
    'horn-r': ['horn-r-none', 'horn-r-default'],
    'horn-l': ['horn-l-none', 'horn-l-default'],
    ears: ['ears-00', 'ears-02'],
    nose: ['nose-01'],
  },
  dwarf: {
    'horn-r': ['horn-r-none'],
    'horn-l': ['horn-l-none'],
    ears: ['ears-00', 'ears-01'],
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
