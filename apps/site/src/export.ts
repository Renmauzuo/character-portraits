/**
 * Exports the current portrait SVG as a downloadable PNG file.
 *
 * Encodes the SVG as a Blob URL, draws it onto a canvas at the
 * specified dimensions, converts to PNG via toDataURL, and triggers
 * a download.
 */
export function downloadPng(svgString: string, width: number, height: number): void {
  const downloadBtn = document.getElementById('download-png') as HTMLButtonElement | null;

  // Disable button while export is in progress
  if (downloadBtn) downloadBtn.disabled = true;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    console.warn('Canvas 2D context is unavailable; PNG export aborted.');
    if (downloadBtn) downloadBtn.disabled = false;
    return;
  }

  const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, width, height);

    const pngDataUrl = canvas.toDataURL('image/png');

    const a = document.createElement('a');
    a.href = pngDataUrl;
    a.download = 'portrait.png';
    a.click();

    URL.revokeObjectURL(url);
    if (downloadBtn) downloadBtn.disabled = false;
  };

  img.onerror = () => {
    console.warn('Failed to load SVG into image for PNG export.');
    URL.revokeObjectURL(url);
    if (downloadBtn) downloadBtn.disabled = false;
  };

  img.src = url;
}
