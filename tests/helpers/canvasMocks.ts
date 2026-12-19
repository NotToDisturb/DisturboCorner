import { mock } from 'bun:test';
import { clearImageCache } from '@/common/utils/canvas';

export function installCanvasAndMediaMocks(options?: { failImages?: boolean; nullCtx?: boolean }) {
  clearImageCache();
  const OriginalImage = globalThis.Image;
  const origGetContext = HTMLCanvasElement.prototype.getContext;
  const origToBlob = HTMLCanvasElement.prototype.toBlob;
  const origCreateObjectURL = URL.createObjectURL;
  const origRevokeObjectURL = URL.revokeObjectURL;
  const origFonts = Object.getOwnPropertyDescriptor(document, 'fonts');

  const fakeCtx = {
    clearRect: mock(() => {}),
    drawImage: mock(() => {}),
    fillText: mock(() => {}),
    measureText: mock((text: string) => ({ width: text.length * 8 })),
    font: '',
    fillStyle: '',
    textAlign: 'start',
  };

  class MockImage {
    crossOrigin = '';
    naturalWidth = 200;
    naturalHeight = 200;
    onload: (() => void) | null = null;
    onerror: ((err: unknown) => void) | null = null;
    private _src = '';
    set src(val: string) {
      this._src = val;
      queueMicrotask(() => {
        if (options?.failImages) {
          this.onerror?.(new Error('img fail'));
        } else {
          this.onload?.();
        }
      });
    }
    get src() {
      return this._src;
    }
  }

  globalThis.Image = MockImage as unknown as typeof Image;
  HTMLCanvasElement.prototype.getContext = mock(() =>
    options?.nullCtx ? null : fakeCtx,
  ) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.toBlob = mock((cb: BlobCallback) =>
    cb(new Blob(['png'], { type: 'image/png' })),
  ) as unknown as typeof HTMLCanvasElement.prototype.toBlob;
  URL.createObjectURL = mock(() => 'blob:mock');
  URL.revokeObjectURL = mock(() => {});

  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: {
      load: mock(async () => []),
      ready: Promise.resolve(),
    },
  });

  return {
    fakeCtx,
    restore: () => {
      globalThis.Image = OriginalImage;
      HTMLCanvasElement.prototype.getContext = origGetContext;
      HTMLCanvasElement.prototype.toBlob = origToBlob;
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
      if (origFonts) {
        Object.defineProperty(document, 'fonts', origFonts);
      }
    },
  };
}

export function installMockFileReader(dataUrl = 'data:image/png;base64,CUSTOM') {
  const OriginalFileReader = globalThis.FileReader;

  class MockFileReader {
    result: string | ArrayBuffer | null = null;
    onload: (() => void) | null = null;
    readAsDataURL(_file: Blob) {
      this.result = dataUrl;
      this.onload?.();
    }
  }

  globalThis.FileReader = MockFileReader as unknown as typeof FileReader;

  return {
    restore: () => {
      globalThis.FileReader = OriginalFileReader;
    },
  };
}
