// Phase 2 bootstrap: runs a tiny hand-written CHIP-8 program through the real
// fetch-decode-execute cycle and draws the resulting framebuffer to the canvas.
// This proves the CPU and the DXYN draw instruction work end to end. The proper
// real-time renderer and run loop arrive in a later phase.
import { Cpu } from './chip8/cpu';
import { DISPLAY_WIDTH, DISPLAY_HEIGHT } from './chip8/spec';

const SCALE = 12;
const ON_COLOR = '#39ff88';
const OFF_COLOR = '#0d0f12';

// A small program that draws the font digits "0" and "1" side by side, then
// halts by jumping to itself. Uses only the opcodes implemented in this phase.
const DEMO_PROGRAM = Uint8Array.from([
  0xa0,
  0x50, // I = 0x050 (font glyph "0")
  0x60,
  0x08, // V0 = 8
  0x61,
  0x0c, // V1 = 12
  0xd0,
  0x15, // draw 5-byte sprite at (V0, V1)
  0xa0,
  0x55, // I = 0x055 (font glyph "1")
  0x60,
  0x10, // V0 = 16
  0xd0,
  0x15, // draw
  0x12,
  0x0e, // jump to self (halt)
]);

function render(ctx: CanvasRenderingContext2D, cpu: Cpu): void {
  ctx.fillStyle = OFF_COLOR;
  ctx.fillRect(0, 0, DISPLAY_WIDTH * SCALE, DISPLAY_HEIGHT * SCALE);
  ctx.fillStyle = ON_COLOR;
  for (let y = 0; y < DISPLAY_HEIGHT; y++) {
    for (let x = 0; x < DISPLAY_WIDTH; x++) {
      if (cpu.display[y * DISPLAY_WIDTH + x] === 1) {
        ctx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }
  }
}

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

  const cpu = new Cpu();
  cpu.loadRom(DEMO_PROGRAM);
  // Run the seven instructions that draw the two digits.
  for (let step = 0; step < 7; step++) {
    cpu.step();
  }
  render(ctx, cpu);
}

main();
