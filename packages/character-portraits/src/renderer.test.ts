import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { renderPortrait } from './renderer';
import { featureRegistry } from './registry';
import { FEATURE_SLOT_ORDER } from './types';
import type { FeatureSlot, PortraitConfig } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build an arbitrary generator for valid PortraitConfig objects. */
function validConfigArb(): fc.Arbitrary<PortraitConfig> {
  // For each slot, optionally pick one of its valid variant ids
  const slotArbs = FEATURE_SLOT_ORDER.map((slot) => {
    const variantIds = featureRegistry[slot].map((v) => v.id);
    return fc.constantFrom(...variantIds).map((id) => ({ slot, id }));
  });

  return fc
    .tuple(
      fc.tuple(...slotArbs),
      // A bitmask deciding which slots to include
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

/** Generate a valid config that has at least `minSlots` populated slots. */
function validConfigWithMinSlots(minSlots: number): fc.Arbitrary<PortraitConfig> {
  return validConfigArb().filter(
    (cfg) => Object.keys(cfg).length >= minSlots,
  );
}

/** Extract data-slot attribute values in order from an SVG string. */
function extractSlotOrder(svg: string): string[] {
  const regex = /data-slot="([^"]+)"/g;
  const slots: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(svg)) !== null) {
    slots.push(match[1]);
  }
  return slots;
}

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------

describe('Renderer — unit tests', () => {
  it('valid config with multiple slots produces SVG with correct <g data-slot> elements in z-order', () => {
    const config: PortraitConfig = {
      background: 'background-default',
      'base-head': 'base-head-default',
      eyes: 'eyes-open',
      mouth: 'mouth-smile',
      headgear: 'headgear-circlet',
    };

    const svg = renderPortrait(config, featureRegistry);

    expect(svg).toContain('<g data-slot="background">');
    expect(svg).toContain('<g data-slot="base-head">');
    expect(svg).toContain('<g data-slot="eyes">');
    expect(svg).toContain('<g data-slot="mouth">');
    expect(svg).toContain('<g data-slot="headgear">');

    // Verify z-order: background before base-head before eyes before mouth before headgear
    const order = extractSlotOrder(svg);
    expect(order).toEqual(['background', 'base-head', 'eyes', 'mouth', 'headgear']);
  });

  it('omitted slot produces no <g data-slot> for that slot', () => {
    const config: PortraitConfig = {
      background: 'background-default',
      eyes: 'eyes-open',
    };

    const svg = renderPortrait(config, featureRegistry);

    expect(svg).toContain('data-slot="background"');
    expect(svg).toContain('data-slot="eyes"');
    expect(svg).not.toContain('data-slot="beard"');
    expect(svg).not.toContain('data-slot="headgear"');
    expect(svg).not.toContain('data-slot="mouth"');
  });

  it('unknown variant id throws with slot name and variant id in message', () => {
    const config: PortraitConfig = {
      eyes: 'eyes-nonexistent-variant',
    };

    expect(() => renderPortrait(config, featureRegistry)).toThrowError(
      /eyes.*eyes-nonexistent-variant|eyes-nonexistent-variant.*eyes/,
    );
  });

  it('null config throws TypeError', () => {
    expect(() =>
      renderPortrait(null as unknown as PortraitConfig, featureRegistry),
    ).toThrow(TypeError);
  });
});

// ---------------------------------------------------------------------------
// Property tests
// ---------------------------------------------------------------------------

describe('Renderer — property tests', () => {
  // Feature: character-portraits, Property 1: Valid config produces a valid SVG document
  it('Property 1: valid config produces a valid SVG document', () => {
    fc.assert(
      fc.property(validConfigArb(), (config) => {
        const svg = renderPortrait(config, featureRegistry);
        expect(svg).toMatch(/^<svg\s/);
        expect(svg).toContain('viewBox="0 0 200 200"');
        expect(svg).toMatch(/<\/svg>$/);
      }),
      { numRuns: 100 },
    );
  });

  // Feature: character-portraits, Property 2: Z-order is preserved in rendered output
  it('Property 2: z-order is preserved in rendered output', () => {
    fc.assert(
      fc.property(validConfigWithMinSlots(2), (config) => {
        const svg = renderPortrait(config, featureRegistry);
        const slotsInOutput = extractSlotOrder(svg);

        // The slots in the output must appear in the same relative order as FEATURE_SLOT_ORDER
        for (let i = 0; i < slotsInOutput.length - 1; i++) {
          const idxA = FEATURE_SLOT_ORDER.indexOf(slotsInOutput[i] as FeatureSlot);
          const idxB = FEATURE_SLOT_ORDER.indexOf(slotsInOutput[i + 1] as FeatureSlot);
          expect(idxA).toBeLessThan(idxB);
        }
      }),
      { numRuns: 100 },
    );
  });

  // Feature: character-portraits, Property 3: Omitted slots produce no element in the output
  it('Property 3: omitted slots produce no element in the output', () => {
    fc.assert(
      fc.property(
        validConfigArb().chain((config) => {
          const presentSlots = new Set(Object.keys(config));
          const absentSlots = FEATURE_SLOT_ORDER.filter(
            (s) => !presentSlots.has(s),
          );
          // Ensure there is at least one absent slot
          if (absentSlots.length === 0) {
            // Remove one slot to guarantee an absent slot
            const keys = Object.keys(config) as FeatureSlot[];
            const removed = keys[0];
            const trimmed = { ...config };
            delete trimmed[removed];
            return fc.constant({
              config: trimmed,
              omittedSlot: removed,
            });
          }
          return fc.constantFrom(...absentSlots).map((omittedSlot) => ({
            config,
            omittedSlot,
          }));
        }),
        ({ config, omittedSlot }) => {
          const svg = renderPortrait(config, featureRegistry);
          expect(svg).not.toContain(`data-slot="${omittedSlot}"`);
        },
      ),
      { numRuns: 100 },
    );
  });

  // Feature: character-portraits, Property 5: Unknown variant id produces a descriptive error
  it('Property 5: unknown variant id produces a descriptive error', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...FEATURE_SLOT_ORDER),
        fc.string({ minLength: 1 }).filter((s) => {
          // Ensure the string is not a valid variant id for ANY slot
          return !FEATURE_SLOT_ORDER.some((slot) =>
            featureRegistry[slot].some((v) => v.id === s),
          );
        }),
        (slot, invalidId) => {
          const config: PortraitConfig = { [slot]: invalidId };
          let caught: Error | undefined;
          try {
            renderPortrait(config, featureRegistry);
          } catch (err) {
            caught = err as Error;
          }
          expect(caught).toBeInstanceOf(Error);
          expect(caught!.message).toContain(slot);
          expect(caught!.message).toContain(invalidId);
        },
      ),
      { numRuns: 100 },
    );
  });
});
