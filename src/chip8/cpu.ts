// The CHIP-8 CPU state: memory, registers, timers, the display buffer and the
// keypad, plus the operations that set it up (reset, ROM loading, font loading)
// and tick the timers. Instruction execution is added in the next phase.
import {
  MEMORY_SIZE,
  REGISTER_COUNT,
  STACK_SIZE,
  KEY_COUNT,
  DISPLAY_WIDTH,
  DISPLAY_HEIGHT,
  PROGRAM_START,
  FONT_START,
  FONTSET,
} from './spec';

const DISPLAY_SIZE = DISPLAY_WIDTH * DISPLAY_HEIGHT;
const MAX_ROM_SIZE = MEMORY_SIZE - PROGRAM_START;

export class Cpu {
  /** 4 KB of addressable memory. */
  readonly memory = new Uint8Array(MEMORY_SIZE);
  /** General-purpose 8-bit registers V0..VF (VF doubles as a flag). */
  readonly v = new Uint8Array(REGISTER_COUNT);
  /** Call stack of return addresses. */
  readonly stack = new Uint16Array(STACK_SIZE);
  /** Monochrome framebuffer, one byte per pixel (0 or 1), row-major. */
  readonly display = new Uint8Array(DISPLAY_SIZE);
  /** Pressed state of each of the 16 keypad keys (0 or 1). */
  readonly keys = new Uint8Array(KEY_COUNT);

  /** Index register, used to point at memory addresses (12-bit). */
  i = 0;
  /** Program counter: address of the next instruction. */
  pc = PROGRAM_START;
  /** Stack pointer: index of the next free stack slot. */
  sp = 0;
  /** Delay timer, counts down at 60 Hz while non-zero. */
  delayTimer = 0;
  /** Sound timer, counts down at 60 Hz; a beep plays while it is non-zero. */
  soundTimer = 0;

  constructor() {
    this.reset();
  }

  /** Restores the machine to its power-on state and reloads the font. */
  reset(): void {
    this.memory.fill(0);
    this.v.fill(0);
    this.stack.fill(0);
    this.display.fill(0);
    this.keys.fill(0);
    this.i = 0;
    this.pc = PROGRAM_START;
    this.sp = 0;
    this.delayTimer = 0;
    this.soundTimer = 0;
    this.loadFont();
  }

  /** Clears the display buffer to all-off. */
  clearDisplay(): void {
    this.display.fill(0);
  }

  /**
   * Loads a program ROM into memory starting at {@link PROGRAM_START}. Throws if
   * the ROM is too large to fit in the available memory.
   */
  loadRom(rom: Uint8Array): void {
    if (rom.length > MAX_ROM_SIZE) {
      throw new Error(`ROM too large: ${rom.length} bytes exceeds the ${MAX_ROM_SIZE}-byte limit`);
    }
    this.memory.set(rom, PROGRAM_START);
  }

  /**
   * Decrements the delay and sound timers by one, stopping at zero. Call at 60 Hz.
   */
  decrementTimers(): void {
    if (this.delayTimer > 0) {
      this.delayTimer--;
    }
    if (this.soundTimer > 0) {
      this.soundTimer--;
    }
  }

  private loadFont(): void {
    this.memory.set(FONTSET, FONT_START);
  }
}
