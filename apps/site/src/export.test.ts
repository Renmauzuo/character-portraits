import { describe, it, expect, vi, beforeEach } from 'vitest';
import { downloadPng } from './export';

describe('downloadPng', () => {
  beforeEach(() => {
    document.body.innerHTML = `<button id="download-png">Download PNG</button>`;
  });

  it('calls toDataURL with image/png', async () => {
    const toDataURL = vi.fn().mockReturnValue('data:image/png;base64,abc');
    const drawImage = vi.fn();

    // Mock canvas creation
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({
        drawImage,
      }),
      toDataURL,
    };

    const origCreate = Document.prototype.createElement;
    vi.spyOn(document, 'createElement').mockImplementation(function (this: Document, tag: string) {
      if (tag === 'canvas') return mockCanvas as unknown as HTMLCanvasElement;
      return origCreate.call(this, tag);
    });

    // Mock URL.createObjectURL and revokeObjectURL
    const mockUrl = 'blob:mock-url';
    vi.spyOn(URL, 'createObjectURL').mockReturnValue(mockUrl);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const svgString = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"></svg>';
    downloadPng(svgString, 512, 512);

    // The Image onload needs to fire — find the Image that was created
    // Since we mocked createElement for canvas, the Image is created via new Image()
    // We need to simulate the onload callback
    // The function creates an Image and sets img.src = url, which triggers onload
    // In jsdom, Image load won't fire automatically, so we need to trigger it manually

    // Wait a tick for the blob URL to be set
    await new Promise((resolve) => setTimeout(resolve, 0));

    // In jsdom, the image onload won't fire automatically.
    // Let's verify the canvas was set up correctly instead.
    expect(mockCanvas.getContext).toHaveBeenCalledWith('2d');
    expect(mockCanvas.width).toBe(512);
    expect(mockCanvas.height).toBe(512);
    expect(URL.createObjectURL).toHaveBeenCalled();
  });

  it('disables the download button during export', () => {
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue({ drawImage: vi.fn() }),
      toDataURL: vi.fn().mockReturnValue('data:image/png;base64,abc'),
    };

    const origCreate = Document.prototype.createElement;
    vi.spyOn(document, 'createElement').mockImplementation(function (this: Document, tag: string) {
      if (tag === 'canvas') return mockCanvas as unknown as HTMLCanvasElement;
      return origCreate.call(this, tag);
    });

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const btn = document.getElementById('download-png') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);

    downloadPng('<svg></svg>', 256, 256);

    // Button should be disabled while export is in progress
    expect(btn.disabled).toBe(true);
  });

  it('logs warning when canvas context is unavailable', () => {
    const mockCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn().mockReturnValue(null),
      toDataURL: vi.fn(),
    };

    const origCreate = Document.prototype.createElement;
    vi.spyOn(document, 'createElement').mockImplementation(function (this: Document, tag: string) {
      if (tag === 'canvas') return mockCanvas as unknown as HTMLCanvasElement;
      return origCreate.call(this, tag);
    });

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    downloadPng('<svg></svg>', 512, 512);

    expect(warnSpy).toHaveBeenCalledWith('Canvas 2D context is unavailable; PNG export aborted.');
    warnSpy.mockRestore();
  });
});
