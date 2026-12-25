// Phase 0 bootstrap: wire the HTML canvas to the code and draw a placeholder so
// the full toolchain (TypeScript, Vite, the browser) is proven end to end. The
// real display renderer arrives once the CPU can produce frames.
import { DISPLAY_WIDTH, DISPLAY_HEIGHT } from './chip8/spec';

const SCALE = 10;

function main(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#screen');
  if (!canvas) {
    throw new Error('canvas element #screen not found');
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2d rendering context is not available');
  }

  canvas.width = DISPLAY_WIDTH * SCALE;
  canvas.height = DISPLAY_HEIGHT * SCALE;

  ctx.fillStyle = '#0d0f12';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#39ff88';
  ctx.font = '16px monospace';
  ctx.fillText('CHIP-8 - phase 0', 14, 32);
}

main();
