// Rendering of the CHIP-8 framebuffer. The Renderer interface keeps the emulator
// loop independent of the DOM (so it can be driven headlessly in tests), while
// CanvasRenderer draws to an HTML canvas.
import { DISPLAY_WIDTH, DISPLAY_HEIGHT } from './spec';

/** Something that can draw a CHIP-8 framebuffer. */
export interface Renderer {
  render(display: Uint8Array): void;
}

export interface CanvasRendererOptions {
  /** Pixels per CHIP-8 pixel. */
  scale?: number;
  /** Color of a lit pixel. */
  onColor?: string;
  /** Color of an unlit pixel. */
  offColor?: string;
}

/** Draws the framebuffer onto a 2D canvas, scaling each CHIP-8 pixel to a block. */
export class CanvasRenderer implements Renderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scale: number;
  private readonly onColor: string;
  private readonly offColor: string;

  constructor(canvas: HTMLCanvasElement, options: CanvasRendererOptions = {}) {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2d rendering context is not available');
    }
    this.ctx = ctx;
    this.scale = options.scale ?? 12;
    this.onColor = options.onColor ?? '#39ff88';
    this.offColor = options.offColor ?? '#0d0f12';

    canvas.width = DISPLAY_WIDTH * this.scale;
    canvas.height = DISPLAY_HEIGHT * this.scale;
  }

  render(display: Uint8Array): void {
    const s = this.scale;
    this.ctx.fillStyle = this.offColor;
    this.ctx.fillRect(0, 0, DISPLAY_WIDTH * s, DISPLAY_HEIGHT * s);
    this.ctx.fillStyle = this.onColor;
    for (let y = 0; y < DISPLAY_HEIGHT; y++) {
      for (let x = 0; x < DISPLAY_WIDTH; x++) {
        if (display[y * DISPLAY_WIDTH + x] === 1) {
          this.ctx.fillRect(x * s, y * s, s, s);
        }
      }
    }
  }
}
