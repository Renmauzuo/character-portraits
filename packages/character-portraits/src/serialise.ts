import { FEATURE_SLOT_ORDER, type FeatureSlot, type PortraitConfig } from './types';

const validSlots = new Set<string>(FEATURE_SLOT_ORDER);

/**
 * Serialises a PortraitConfig to a JSON string.
 */
export function serialisePortrait(config: PortraitConfig): string {
  return JSON.stringify(config);
}

/**
 * Deserialises a JSON string into a validated PortraitConfig.
 *
 * Throws on malformed JSON or invalid schema (bad keys, non-string values, empty values).
 */
export function deserialisePortrait(json: string): PortraitConfig {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid PortraitConfig: malformed JSON — ${message}`);
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Invalid PortraitConfig: top-level value must be a plain object');
  }

  const obj = parsed as Record<string, unknown>;

  for (const key of Object.keys(obj)) {
    if (!validSlots.has(key)) {
      throw new Error(`Invalid PortraitConfig: "${key}" is not a valid FeatureSlot`);
    }

    const value = obj[key];
    if (typeof value !== 'string') {
      throw new Error(`Invalid PortraitConfig: value for "${key}" must be a string`);
    }
    if (value.length === 0) {
      throw new Error(`Invalid PortraitConfig: value for "${key}" must be a non-empty string`);
    }
  }

  return obj as PortraitConfig;
}
