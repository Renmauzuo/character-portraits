import type { FeatureRegistry, VariantDescriptor } from './types';

// Shoulders
import shouldersDefault from './assets/shoulders/shoulders-default.svg';

// Shirt
import shirtDefault from './assets/shirt/shirt-default.svg';

// Neck
import neckDefault from './assets/neck/neck-default.svg';

// Head
import headDefault from './assets/head/head-default.svg';

// Chin
import chin00 from './assets/chin/chin-00.svg';
import chin01 from './assets/chin/chin-01.svg';

// Eyes
import eyes00 from './assets/eyes/eyes-00.svg';
import eyes01 from './assets/eyes/eyes-01.svg';

// Nose
import nose00 from './assets/nose/nose-00.svg';
import nose01 from './assets/nose/nose-01.svg';

// Brows
import brows00 from './assets/brows/brows-00.svg';
import brows01 from './assets/brows/brows-01.svg';

// Horns
import hornsRight from './assets/horns/horns-right.svg';
import hornsLeft from './assets/horns/horns-left.svg';

// Hair
import hairShort from './assets/hair/hair-short.svg';
import hairLong from './assets/hair/hair-long.svg';

// Mouth
import mouth00 from './assets/mouth/mouth-00.svg';
import mouth01 from './assets/mouth/mouth-01.svg';
import mouth02 from './assets/mouth/mouth-02.svg';

// Ears
import ears00 from './assets/ears/ears-00.svg';
import ears01 from './assets/ears/ears-01.svg';
import ears02 from './assets/ears/ears-02.svg';
import ears03 from './assets/ears/ears-03.svg';

/**
 * Extracts a human-readable label from a variant id.
 * e.g. "chin-00" → "00", "hair-long" → "Long"
 */
function toLabel(id: string): string {
  const parts = id.split('-');
  const lastPart = parts[parts.length - 1];
  // If it's a numeric suffix, keep it as-is
  if (/^\d+$/.test(lastPart)) {
    return `Variant ${lastPart}`;
  }
  return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
}

function variant(id: string, svg: string): VariantDescriptor {
  return { id, label: toLabel(id), svg };
}

export const featureRegistry: FeatureRegistry = {
  'shoulders': [
    variant('shoulders-default', shouldersDefault),
  ],
  'shirt': [
    variant('shirt-default', shirtDefault),
  ],
  'neck': [
    variant('neck-default', neckDefault),
  ],
  'head': [
    variant('head-default', headDefault),
  ],
  'chin': [
    variant('chin-00', chin00),
    variant('chin-01', chin01),
  ],
  'eyes': [
    variant('eyes-00', eyes00),
    variant('eyes-01', eyes01),
  ],
  'nose': [
    variant('nose-00', nose00),
    variant('nose-01', nose01),
  ],
  'brows': [
    variant('brows-00', brows00),
    variant('brows-01', brows01),
  ],
  'horn-r': [
    variant('horn-r-none', ''),
    variant('horn-r-default', hornsRight),
  ],
  'hair': [
    variant('hair-short', hairShort),
    variant('hair-long', hairLong),
  ],
  'mouth': [
    variant('mouth-00', mouth00),
    variant('mouth-01', mouth01),
    variant('mouth-02', mouth02),
  ],
  'ears': [
    variant('ears-00', ears00),
    variant('ears-01', ears01),
    variant('ears-02', ears02),
    variant('ears-03', ears03),
  ],
  'horn-l': [
    variant('horn-l-none', ''),
    variant('horn-l-default', hornsLeft),
  ],
};

export type { FeatureRegistry } from './types';
