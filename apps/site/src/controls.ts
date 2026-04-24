import { FEATURE_SLOT_ORDER } from 'character-portraits';
import type { FeatureRegistry, FeatureSlot } from 'character-portraits';

/**
 * Returns a formatted counter string in the format "{index}/{total}".
 * index is 1-based, total is the total count.
 */
export function formatCounter(index: number, total: number): string {
  return `${index}/${total}`;
}

/**
 * Updates the counter text for a given slot's control element.
 * index is 0-based; the display is 1-based.
 */
export function updateCounter(slot: FeatureSlot, index: number, total: number): void {
  const control = document.querySelector(`.slot-control[data-slot="${slot}"]`);
  if (!control) return;
  const counter = control.querySelector('.counter');
  if (!counter) return;
  counter.textContent = formatCounter(index + 1, total);
}

/**
 * Builds per-slot DOM controls and appends them to #controls.
 * Each slot gets prev/next buttons, a counter span, and a label.
 * Button clicks dispatch a bubbling 'slot-change' CustomEvent.
 */
export function buildSlotControls(registry: FeatureRegistry): void {
  const container = document.getElementById('controls');
  if (!container) return;

  for (const slot of FEATURE_SLOT_ORDER) {
    const variants = registry[slot];
    const div = document.createElement('div');
    div.className = 'slot-control';
    div.dataset.slot = slot;

    const prevBtn = document.createElement('button');
    prevBtn.className = 'prev';
    prevBtn.textContent = '←';
    prevBtn.setAttribute('aria-label', `Previous ${slot}`);

    const counter = document.createElement('span');
    counter.className = 'counter';
    counter.textContent = formatCounter(1, variants.length);

    const nextBtn = document.createElement('button');
    nextBtn.className = 'next';
    nextBtn.textContent = '→';
    nextBtn.setAttribute('aria-label', `Next ${slot}`);

    const label = document.createElement('span');
    label.className = 'slot-label';
    label.textContent = slot.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');

    prevBtn.addEventListener('click', () => {
      container.dispatchEvent(
        new CustomEvent('slot-change', {
          detail: { slot, direction: 'prev' as const },
          bubbles: true,
        }),
      );
    });

    nextBtn.addEventListener('click', () => {
      container.dispatchEvent(
        new CustomEvent('slot-change', {
          detail: { slot, direction: 'next' as const },
          bubbles: true,
        }),
      );
    });

    div.appendChild(prevBtn);
    div.appendChild(counter);
    div.appendChild(nextBtn);
    div.appendChild(label);
    container.appendChild(div);
  }
}
