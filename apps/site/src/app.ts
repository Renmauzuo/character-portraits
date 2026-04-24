import {
  FEATURE_SLOT_ORDER,
  featureRegistry,
  generatePreset,
  serialisePortrait,
  renderPortrait,
} from 'character-portraits';
import type { PortraitConfig, FeatureSlot } from 'character-portraits';

import { buildSlotControls, updateCounter } from './controls';
import { updatePreview } from './preview';
import { downloadPng } from './export';

/** Application state: current config and per-slot variant index. */
type AppState = {
  config: PortraitConfig;
  indices: Record<FeatureSlot, number>;
};

function initialIndices(config: PortraitConfig): Record<FeatureSlot, number> {
  const indices = {} as Record<FeatureSlot, number>;
  for (const slot of FEATURE_SLOT_ORDER) {
    const variantId = config[slot];
    const variants = featureRegistry[slot];
    const idx = variants.findIndex((v) => v.id === variantId);
    indices[slot] = idx >= 0 ? idx : 0;
  }
  return indices;
}

function syncConfigJson(state: AppState): void {
  const el = document.getElementById('config-json');
  if (el) el.textContent = serialisePortrait(state.config);
}

function refreshAllCounters(state: AppState): void {
  for (const slot of FEATURE_SLOT_ORDER) {
    updateCounter(slot, state.indices[slot], featureRegistry[slot].length);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Build slot controls in the DOM
  buildSlotControls(featureRegistry);

  // Initialise state from a human preset
  const config = generatePreset('human');
  const state: AppState = {
    config,
    indices: initialIndices(config),
  };

  updatePreview(state.config, featureRegistry);
  refreshAllCounters(state);
  syncConfigJson(state);

  // Listen for slot-change custom events from controls
  const controls = document.getElementById('controls');
  if (controls) {
    controls.addEventListener('slot-change', ((e: CustomEvent<{ slot: FeatureSlot; direction: 'prev' | 'next' }>) => {
      const { slot, direction } = e.detail;
      const variants = featureRegistry[slot];
      const total = variants.length;

      let idx = state.indices[slot];
      if (direction === 'next') {
        idx = (idx + 1) % total;
      } else {
        idx = (idx - 1 + total) % total;
      }

      state.indices[slot] = idx;
      state.config[slot] = variants[idx].id;

      updatePreview(state.config, featureRegistry);
      updateCounter(slot, idx, total);
      syncConfigJson(state);
    }) as EventListener);
  }

  // Random Preset button
  const applyPresetBtn = document.getElementById('apply-preset');
  const raceSelect = document.getElementById('race-select') as HTMLSelectElement | null;

  if (applyPresetBtn && raceSelect) {
    applyPresetBtn.addEventListener('click', () => {
      const race = raceSelect.value;
      let newConfig: PortraitConfig;

      if (race === 'random') {
        newConfig = {};
        for (const slot of FEATURE_SLOT_ORDER) {
          const variants = featureRegistry[slot];
          newConfig[slot] = variants[Math.floor(Math.random() * variants.length)].id;
        }
      } else {
        newConfig = generatePreset(race);
      }

      state.config = newConfig;
      state.indices = initialIndices(newConfig);

      updatePreview(state.config, featureRegistry);
      refreshAllCounters(state);
      syncConfigJson(state);
    });
  }

  // Download PNG button
  const downloadBtn = document.getElementById('download-png');
  const widthInput = document.getElementById('export-width') as HTMLInputElement | null;
  const heightInput = document.getElementById('export-height') as HTMLInputElement | null;

  if (downloadBtn && widthInput && heightInput) {
    downloadBtn.addEventListener('click', () => {
      const w = parseInt(widthInput.value, 10) || 512;
      const h = parseInt(heightInput.value, 10) || 512;
      const svgString = renderPortrait(state.config, featureRegistry);
      downloadPng(svgString, w, h);
    });
  }
});
