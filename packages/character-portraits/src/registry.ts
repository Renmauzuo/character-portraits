import type { FeatureRegistry, VariantDescriptor } from './types';

// Background
import backgroundDefault from './assets/background/background-default.svg';
import backgroundTavern from './assets/background/background-tavern.svg';

// Base head
import baseHeadDefault from './assets/base-head/base-head-default.svg';

// Ears
import earsHuman from './assets/ears/ears-human.svg';
import earsPointed from './assets/ears/ears-pointed.svg';

// Nose
import noseDefault from './assets/nose/nose-default.svg';
import noseBroad from './assets/nose/nose-broad.svg';

// Chin
import chinDefault from './assets/chin/chin-default.svg';
import chinStrong from './assets/chin/chin-strong.svg';

// Cheeks
import cheeksDefault from './assets/cheeks/cheeks-default.svg';
import cheeksHigh from './assets/cheeks/cheeks-high.svg';

// Neck
import neckDefault from './assets/neck/neck-default.svg';

// Hair back
import hairBackShort from './assets/hair-back/hair-back-short.svg';
import hairBackLong from './assets/hair-back/hair-back-long.svg';

// Eye color
import eyeColorBrown from './assets/eye-color/eye-color-brown.svg';
import eyeColorBlue from './assets/eye-color/eye-color-blue.svg';

// Eyes
import eyesOpen from './assets/eyes/eyes-open.svg';
import eyesClosed from './assets/eyes/eyes-closed.svg';

// Mouth
import mouthSmile from './assets/mouth/mouth-smile.svg';
import mouthFrown from './assets/mouth/mouth-frown.svg';

// Hair front
import hairFrontShort from './assets/hair-front/hair-front-short.svg';
import hairFrontLong from './assets/hair-front/hair-front-long.svg';

// Beard
import beardNone from './assets/beard/beard-none.svg';
import beardFull from './assets/beard/beard-full.svg';

// Hair color
import hairColorBrown from './assets/hair-color/hair-color-brown.svg';
import hairColorBlonde from './assets/hair-color/hair-color-blonde.svg';

// Clothes
import clothesSimple from './assets/clothes/clothes-simple.svg';
import clothesArmor from './assets/clothes/clothes-armor.svg';

// Headgear
import headgearNone from './assets/headgear/headgear-none.svg';
import headgearCirclet from './assets/headgear/headgear-circlet.svg';

/**
 * Extracts a human-readable label from a variant id.
 * e.g. "background-default" → "Default", "hair-back-long" → "Long"
 */
function toLabel(id: string): string {
  const parts = id.split('-');
  const lastPart = parts[parts.length - 1];
  return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
}

function variant(id: string, svg: string): VariantDescriptor {
  return { id, label: toLabel(id), svg };
}

export const featureRegistry: FeatureRegistry = {
  'background': [
    variant('background-default', backgroundDefault),
    variant('background-tavern', backgroundTavern),
  ],
  'base-head': [
    variant('base-head-default', baseHeadDefault),
  ],
  'ears': [
    variant('ears-human', earsHuman),
    variant('ears-pointed', earsPointed),
  ],
  'nose': [
    variant('nose-default', noseDefault),
    variant('nose-broad', noseBroad),
  ],
  'chin': [
    variant('chin-default', chinDefault),
    variant('chin-strong', chinStrong),
  ],
  'cheeks': [
    variant('cheeks-default', cheeksDefault),
    variant('cheeks-high', cheeksHigh),
  ],
  'neck': [
    variant('neck-default', neckDefault),
  ],
  'hair-back': [
    variant('hair-back-short', hairBackShort),
    variant('hair-back-long', hairBackLong),
  ],
  'eye-color': [
    variant('eye-color-brown', eyeColorBrown),
    variant('eye-color-blue', eyeColorBlue),
  ],
  'eyes': [
    variant('eyes-open', eyesOpen),
    variant('eyes-closed', eyesClosed),
  ],
  'mouth': [
    variant('mouth-smile', mouthSmile),
    variant('mouth-frown', mouthFrown),
  ],
  'hair-front': [
    variant('hair-front-short', hairFrontShort),
    variant('hair-front-long', hairFrontLong),
  ],
  'beard': [
    variant('beard-none', beardNone),
    variant('beard-full', beardFull),
  ],
  'hair-color': [
    variant('hair-color-brown', hairColorBrown),
    variant('hair-color-blonde', hairColorBlonde),
  ],
  'clothes': [
    variant('clothes-simple', clothesSimple),
    variant('clothes-armor', clothesArmor),
  ],
  'headgear': [
    variant('headgear-none', headgearNone),
    variant('headgear-circlet', headgearCirclet),
  ],
};

export type { FeatureRegistry } from './types';
