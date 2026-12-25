// The CHIP-8 CPU: machine state (memory, registers, timers, display, keypad),
// its setup operations (reset, ROM/font loading), and the fetch-decode-execute
// cycle. This phase implements the core opcodes; the rest arrive next.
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
const ADDRESS_MASK = 0x0fff;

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

  /** Decrements the delay and sound timers by one, stopping at zero. Call at 60 Hz. */
  decrementTimers(): void {
    if (this.delayTimer > 0) {
      this.delayTimer--;
    }
    if (this.soundTimer > 0) {
      this.soundTimer--;
    }
  }

  /** Runs one fetch-decode-execute cycle. */
  step(): void {
    const opcode = this.fetch();
    this.execute(opcode);
  }

  /** Reads the 16-bit instruction at PC (big-endian) and advances PC by two. */
  private fetch(): number {
    const high = this.memory[this.pc & ADDRESS_MASK];
    const low = this.memory[(this.pc + 1) & ADDRESS_MASK];
    this.pc = (this.pc + 2) & ADDRESS_MASK;
    return (high << 8) | low;
  }

  /** Decodes and executes a single opcode. */
  private execute(opcode: number): void {
    const nnn = opcode & 0x0fff;
    const nn = opcode & 0x00ff;
    const n = opcode & 0x000f;
    const x = (opcode & 0x0f00) >> 8;
    const y = (opcode & 0x00f0) >> 4;

    switch (opcode & 0xf000) {
      case 0x0000:
        if (opcode === 0x00e0) {
          this.clearDisplay();
        } else if (opcode === 0x00ee) {
          this.ret();
        } else {
          this.unknown(opcode);
        }
        break;
      case 0x1000: // 1NNN: jump to NNN
        this.pc = nnn;
        break;
      case 0x2000: // 2NNN: call subroutine at NNN
        this.call(nnn);
        break;
      case 0x6000: // 6XNN: set VX = NN
        this.v[x] = nn;
        break;
      case 0x7000: // 7XNN: add NN to VX (wraps, no carry flag)
        this.v[x] = (this.v[x] + nn) & 0xff;
        break;
      case 0xa000: // ANNN: set I = NNN
        this.i = nnn;
        break;
      case 0xd000: // DXYN: draw sprite
        this.drawSprite(x, y, n);
        break;
      default:
        this.unknown(opcode);
    }
  }

  private call(nnn: number): void {
    if (this.sp >= STACK_SIZE) {
      throw new Error('stack overflow');
    }
    this.stack[this.sp] = this.pc;
    this.sp++;
    this.pc = nnn;
  }

  private ret(): void {
    if (this.sp <= 0) {
      throw new Error('stack underflow');
    }
    this.sp--;
    this.pc = this.stack[this.sp];
  }

  /**
   * DXYN: draws an N-byte sprite from memory at I at coordinates (VX, VY) by
   * XOR-ing it onto the display. The starting position wraps around the screen;
   * pixels past an edge are clipped. VF is set to 1 if any lit pixel is turned
   * off (a collision), otherwise 0.
   */
  private drawSprite(x: number, y: number, height: number): void {
    const startX = this.v[x] % DISPLAY_WIDTH;
    const startY = this.v[y] % DISPLAY_HEIGHT;
    this.v[0xf] = 0;

    for (let row = 0; row < height; row++) {
      const spriteByte = this.memory[(this.i + row) & ADDRESS_MASK];
      const py = startY + row;
      if (py >= DISPLAY_HEIGHT) {
        break;
      }
      for (let col = 0; col < 8; col++) {
        const spritePixel = (spriteByte >> (7 - col)) & 1;
        if (spritePixel === 0) {
          continue;
        }
        const px = startX + col;
        if (px >= DISPLAY_WIDTH) {
          continue;
        }
        const index = py * DISPLAY_WIDTH + px;
        if (this.display[index] === 1) {
          this.v[0xf] = 1;
        }
        this.display[index] ^= 1;
      }
    }
  }

  private unknown(opcode: number): never {
    throw new Error(`unknown opcode: 0x${opcode.toString(16).padStart(4, '0')}`);
  }

  private loadFont(): void {
    this.memory.set(FONTSET, FONT_START);
  }
}
