import { describe, it, expect, beforeEach } from 'vitest';
import { formatCounter, updateCounter } from './controls';

describe('formatCounter', () => {
  it('formats 1/1', () => {
    expect(formatCounter(1, 1)).toBe('1/1');
  });

  it('formats 3/13', () => {
    expect(formatCounter(3, 13)).toBe('3/13');
  });

  it('formats large numbers', () => {
    expect(formatCounter(99, 100)).toBe('99/100');
  });
});

describe('updateCounter', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="controls">
        <div class="slot-control" data-slot="eyes">
          <button class="prev">←</button>
          <span class="counter">1/2</span>
          <button class="next">→</button>
          <span class="slot-label">eyes</span>
        </div>
        <div class="slot-control" data-slot="mouth">
          <button class="prev">←</button>
          <span class="counter">1/2</span>
          <button class="next">→</button>
          <span class="slot-label">mouth</span>
        </div>
      </div>
    `;
  });

  it('sets counter text for index 0 of 2', () => {
    updateCounter('eyes', 0, 2);
    const counter = document.querySelector('.slot-control[data-slot="eyes"] .counter')!;
    expect(counter.textContent).toBe('1/2');
  });

  it('sets counter text for index 1 of 2', () => {
    updateCounter('eyes', 1, 2);
    const counter = document.querySelector('.slot-control[data-slot="eyes"] .counter')!;
    expect(counter.textContent).toBe('2/2');
  });

  it('sets counter text for a different slot', () => {
    updateCounter('mouth', 0, 5);
    const counter = document.querySelector('.slot-control[data-slot="mouth"] .counter')!;
    expect(counter.textContent).toBe('1/5');
  });

  it('does nothing when slot element is missing', () => {
    // Should not throw
    updateCounter('background', 0, 2);
  });
});

// Feature: character-portraits, Property 10: Slot counter string matches the expected format
import fc from 'fast-check';

describe('Property 10: Slot counter string matches the expected format', () => {
  it('formatCounter returns "{index}/{total}" for all valid index/total pairs', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10000 }).chain((total) =>
          fc.tuple(fc.integer({ min: 1, max: total }), fc.constant(total)),
        ),
        ([index, total]) => {
          const result = formatCounter(index, total);
          expect(result).toBe(`${index}/${total}`);
        },
      ),
      { numRuns: 100 },
    );
  });

  /**
   * Validates: Requirements 8.3
   */
});
