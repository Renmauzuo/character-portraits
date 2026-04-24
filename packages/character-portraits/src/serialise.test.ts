import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { serialisePortrait, deserialisePortrait } from './serialise';
import { FEATURE_SLOT_ORDER } from './types';
import { featureRegistry } from './registry';
import type { PortraitConfig } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build an arbitrary generator for valid PortraitConfig objects. */
function validConfigArb(): fc.Arbitrary<PortraitConfig> {
  const slotArbs = FEATURE_SLOT_ORDER.map((slot) => {
    const variantIds = featureRegistry[slot].map((v) => v.id);
    return fc.constantFrom(...variantIds).map((id) => ({ slot, id }));
  });

  return fc
    .tuple(
      fc.tuple(...slotArbs),
      fc.array(fc.boolean(), {
        minLength: FEATURE_SLOT_ORDER.length,
        maxLength: FEATURE_SLOT_ORDER.length,
      }),
    )
    .map(([choices, mask]) => {
      const config: PortraitConfig = {};
      choices.forEach((choice, i) => {
        if (mask[i]) {
          config[choice.slot] = choice.id;
        }
      });
      return config;
    });
}

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------

describe('Serialise — unit tests', () => {
  it('round-trip: serialise then deserialise returns equivalent config', () => {
    const config: PortraitConfig = {
      background: 'background-default',
      eyes: 'eyes-open',
      mouth: 'mouth-smile',
      beard: 'beard-none',
    };

    const json = serialisePortrait(config);
    const restored = deserialisePortrait(json);
    expect(restored).toEqual(config);
  });

  it('malformed JSON string throws with "malformed JSON" in message', () => {
    expect(() => deserialisePortrait('not valid json {')).toThrowError(
      /malformed JSON/,
    );
  });

  it('object with invalid slot key throws with "not a valid FeatureSlot" in message', () => {
    const json = JSON.stringify({ invalidSlot: 'some-value' });
    expect(() => deserialisePortrait(json)).toThrowError(
      /not a valid FeatureSlot/,
    );
  });

  it('object with non-string value throws descriptive error', () => {
    const json = JSON.stringify({ eyes: 42 });
    expect(() => deserialisePortrait(json)).toThrowError(
      /must be a string/,
    );
  });
});

// ---------------------------------------------------------------------------
// Property tests
// ---------------------------------------------------------------------------

describe('Serialise — property tests', () => {
  // Feature: character-portraits, Property 8: Serialisation round-trip preserves the PortraitConfig
  it('Property 8: serialisation round-trip preserves the PortraitConfig', () => {
    fc.assert(
      fc.property(validConfigArb(), (config) => {
        const restored = deserialisePortrait(serialisePortrait(config));
        expect(restored).toEqual(config);
      }),
      { numRuns: 100 },
    );
  });

  // Feature: character-portraits, Property 9: Deserialisation of invalid input throws a descriptive error
  it('Property 9: deserialisation of invalid input throws a descriptive error', () => {
    const invalidInputArb = fc.oneof(
      // Malformed JSON strings
      fc.string({ minLength: 1 }).filter((s) => {
        try {
          JSON.parse(s);
          return false;
        } catch {
          return true;
        }
      }),
      // Objects with invalid slot keys
      fc
        .dictionary(
          fc.string({ minLength: 1 }).filter(
            (k) => !(FEATURE_SLOT_ORDER as readonly string[]).includes(k),
          ),
          fc.string({ minLength: 1 }),
          { minKeys: 1 },
        )
        .map((obj) => JSON.stringify(obj)),
      // Objects with non-string values
      fc
        .tuple(
          fc.constantFrom(...FEATURE_SLOT_ORDER),
          fc.oneof(
            fc.integer(),
            fc.boolean(),
            fc.constant(null),
            fc.array(fc.integer()),
          ),
        )
        .map(([slot, value]) => JSON.stringify({ [slot]: value })),
    );

    fc.assert(
      fc.property(invalidInputArb, (input) => {
        let caught: Error | undefined;
        try {
          deserialisePortrait(input);
        } catch (err) {
          caught = err as Error;
        }
        expect(caught).toBeInstanceOf(Error);
        expect(caught!.message.length).toBeGreaterThan(0);
      }),
      { numRuns: 100 },
    );
  });
});
