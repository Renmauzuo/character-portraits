import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { featureRegistry } from './registry';
import { FEATURE_SLOT_ORDER } from './types';
import type { FeatureSlot } from './types';

describe('Registry — unit tests', () => {
  it('every FeatureSlot key is present in featureRegistry', () => {
    for (const slot of FEATURE_SLOT_ORDER) {
      expect(featureRegistry).toHaveProperty(slot);
    }
  });

  it('each slot has at least one variant', () => {
    for (const slot of FEATURE_SLOT_ORDER) {
      expect(featureRegistry[slot].length).toBeGreaterThanOrEqual(1);
    }
  });

  it('each variant has non-empty id, label, and svg string', () => {
    for (const slot of FEATURE_SLOT_ORDER) {
      for (const variant of featureRegistry[slot]) {
        expect(typeof variant.id).toBe('string');
        expect(variant.id.length).toBeGreaterThan(0);
        expect(typeof variant.label).toBe('string');
        expect(variant.label.length).toBeGreaterThan(0);
        expect(typeof variant.svg).toBe('string');
        // -none variants have empty svg strings; all others must be non-empty
        if (!variant.id.endsWith('-none')) {
          expect(variant.svg.length).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('Registry — property tests', () => {
  // Feature: character-portraits, Property 4: Every variant descriptor is structurally complete with unique ids
  it('Property 4: every variant descriptor is structurally complete with unique ids', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...FEATURE_SLOT_ORDER),
        (slot: FeatureSlot) => {
          const variants = featureRegistry[slot];

          // At least one variant per slot
          expect(variants.length).toBeGreaterThanOrEqual(1);

          const ids = new Set<string>();
          for (const variant of variants) {
            // Structural completeness
            expect(typeof variant.id).toBe('string');
            expect(variant.id.length).toBeGreaterThan(0);
            expect(typeof variant.label).toBe('string');
            expect(variant.label.length).toBeGreaterThan(0);
            expect(typeof variant.svg).toBe('string');
            // -none variants have empty svg strings; all others must be non-empty
            if (!variant.id.endsWith('-none')) {
              expect(variant.svg.length).toBeGreaterThan(0);
            }

            // Uniqueness within slot
            expect(ids.has(variant.id)).toBe(false);
            ids.add(variant.id);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
