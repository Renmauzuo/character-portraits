import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { generatePreset, PRESETS } from './presets';
import { RACE_NAMES, FEATURE_SLOT_ORDER } from './types';
import { featureRegistry } from './registry';
import type { RaceName, FeatureSlot } from './types';

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------

describe('Presets — unit tests', () => {
  it.each([...RACE_NAMES])('generatePreset("%s") returns a config with all 13 slots populated', (race) => {
    const config = generatePreset(race);
    for (const slot of FEATURE_SLOT_ORDER) {
      expect(config).toHaveProperty(slot);
      expect(typeof config[slot]).toBe('string');
      expect((config[slot] as string).length).toBeGreaterThan(0);
    }
  });

  it.each([...RACE_NAMES])('generatePreset("%s") constrained slots contain only allowed variants', (race) => {
    const config = generatePreset(race);
    const preset = PRESETS[race];

    for (const [slot, allowedIds] of Object.entries(preset)) {
      const chosenId = config[slot as FeatureSlot];
      expect(allowedIds).toContain(chosenId);
    }
  });

  it('unknown race throws with all valid race names in the message', () => {
    let caught: Error | undefined;
    try {
      generatePreset('goblin');
    } catch (err) {
      caught = err as Error;
    }
    expect(caught).toBeInstanceOf(Error);
    for (const name of RACE_NAMES) {
      expect(caught!.message).toContain(name);
    }
  });
});

// ---------------------------------------------------------------------------
// Property tests
// ---------------------------------------------------------------------------

describe('Presets — property tests', () => {
  // Feature: character-portraits, Property 6: generatePreset returns only race-allowed variants
  it('Property 6: generatePreset returns only race-allowed variants', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...RACE_NAMES),
        (race: RaceName) => {
          const config = generatePreset(race);
          const preset = PRESETS[race];

          for (const slot of FEATURE_SLOT_ORDER) {
            const chosenId = config[slot];
            expect(chosenId).toBeDefined();

            // Determine the allowed set for this slot
            const allowedIds =
              preset[slot] ?? featureRegistry[slot].map((v) => v.id);

            expect(allowedIds).toContain(chosenId);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  // Feature: character-portraits, Property 7: Unknown race name produces a descriptive error listing valid races
  it('Property 7: unknown race name produces a descriptive error listing valid races', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(
          (s) => !(RACE_NAMES as readonly string[]).includes(s),
        ),
        (invalidRace) => {
          let caught: Error | undefined;
          try {
            generatePreset(invalidRace);
          } catch (err) {
            caught = err as Error;
          }
          expect(caught).toBeInstanceOf(Error);
          for (const name of RACE_NAMES) {
            expect(caught!.message).toContain(name);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
