import { renderPortrait } from 'character-portraits';
import type { PortraitConfig, FeatureRegistry } from 'character-portraits';

/**
 * Renders the portrait SVG and injects it into #portrait-preview.
 */
export function updatePreview(config: PortraitConfig, registry: FeatureRegistry): void {
  const container = document.getElementById('portrait-preview');
  if (!container) return;
  container.innerHTML = renderPortrait(config, registry);
}
