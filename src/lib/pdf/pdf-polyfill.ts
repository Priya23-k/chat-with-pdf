// Full polyfills for PDF parsing in Node.js

// Try to load canvas, fall back to mock
let CanvasModule: any;
try {
  CanvasModule = require("@napi-rs/canvas");
} catch {
  try {
    CanvasModule = require("canvas");
  } catch {
    // Mock canvas if not available
    CanvasModule = {
      createCanvas: (w: number, h: number) => ({
        getContext: () => ({
          fillRect: () => {},
          drawImage: () => {},
          getImageData: () => ({ data: new Uint8Array(w * h * 4) }),
        }),
        toBuffer: () => Buffer.alloc(0),
      }),
    };
  }
}

// Set globals
(globalThis as any).HTMLCanvasElement = class {};
(globalThis as any).HTMLImageElement = class {};
(globalThis as any).HTMLVideoElement = class {};
(globalThis as any).CanvasRenderingContext2D = class {};
(globalThis as any).ImageData = CanvasModule.ImageData || class {};
(globalThis as any).DOMMatrix = class {
  a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
};
(globalThis as any).Path2D = class {};
(globalThis as any).CanvasGradient = class {};
(globalThis as any).CanvasPattern = class {};

export default CanvasModule;