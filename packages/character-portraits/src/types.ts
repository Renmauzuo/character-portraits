export const FEATURE_SLOT_ORDER = [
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

export type FeatureSlot = typeof FEATURE_SLOT_ORDER[number];

export type Variant = {
  slotId: FeatureSlot;
  variantId: string;
};

export type VariantDescriptor = {
  id: string;
  label: string;
  svg: string;
};

export type PortraitConfig = Partial<Record<FeatureSlot, string>>;

export type FeatureRegistry = Record<FeatureSlot, VariantDescriptor[]>;

export const RACE_NAMES = ['human', 'elf', 'half-orc', 'dwarf'] as const;

export type RaceName = typeof RACE_NAMES[number];
