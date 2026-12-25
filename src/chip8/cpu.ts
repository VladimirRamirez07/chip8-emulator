// The CHIP-8 CPU: machine state (memory, registers, timers, display, keypad),
// its setup operations (reset, ROM/font loading), and the full fetch-decode-
// execute cycle implementing the complete CHIP-8 instruction set.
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
const FONT_BYTES_PER_GLYPH = 5;

/** A source of random bytes (0..255), injectable for deterministic tests. */
export type RandomByte = () => number;

const defaultRandom: RandomByte = () => Math.floor(Math.random() * 256);

export class Cpu {
  readonly memory = new Uint8Array(MEMORY_SIZE);
  readonly v = new Uint8Array(REGISTER_COUNT);
  readonly stack = new Uint16Array(STACK_SIZE);
  readonly display = new Uint8Array(DISPLAY_SIZE);
  readonly keys = new Uint8Array(KEY_COUNT);

  i = 0;
  pc = PROGRAM_START;
  sp = 0;
  delayTimer = 0;
  soundTimer = 0;

  private readonly random: RandomByte;

  constructor(random: RandomByte = defaultRandom) {
    this.random = random;
    this.reset();
  }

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

  clearDisplay(): void {
    this.display.fill(0);
  }

  loadRom(rom: Uint8Array): void {
    if (rom.length > MAX_ROM_SIZE) {
      throw new Error(`ROM too large: ${rom.length} bytes exceeds the ${MAX_ROM_SIZE}-byte limit`);
    }
    this.memory.set(rom, PROGRAM_START);
  }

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

  private fetch(): number {
    const high = this.memory[this.pc & ADDRESS_MASK];
    const low = this.memory[(this.pc + 1) & ADDRESS_MASK];
    this.pc = (this.pc + 2) & ADDRESS_MASK;
    return (high << 8) | low;
  }

  private execute(opcode: number): void {
    const nnn = opcode & 0x0fff;
    const nn = opcode & 0x00ff;
    const n = opcode & 0x000f;
    const x = (opcode & 0x0f00) >> 8;
    const y = (opcode & 0x00f0) >> 4;

    switch (opcode & 0xf000) {
      case 0x0000:
        if (opcode === 0x00e0) this.clearDisplay();
        else if (opcode === 0x00ee) this.ret();
        else this.unknown(opcode);
        break;
      case 0x1000:
        this.pc = nnn;
        break;
      case 0x2000:
        this.call(nnn);
        break;
      case 0x3000: // 3XNN: skip if VX == NN
        this.skipIf(this.v[x] === nn);
        break;
      case 0x4000: // 4XNN: skip if VX != NN
        this.skipIf(this.v[x] !== nn);
        break;
      case 0x5000: // 5XY0: skip if VX == VY
        if (n !== 0) this.unknown(opcode);
        else this.skipIf(this.v[x] === this.v[y]);
        break;
      case 0x6000:
        this.v[x] = nn;
        break;
      case 0x7000:
        this.v[x] = (this.v[x] + nn) & 0xff;
        break;
      case 0x8000:
        this.executeArithmetic(opcode, x, y, n);
        break;
      case 0x9000: // 9XY0: skip if VX != VY
        if (n !== 0) this.unknown(opcode);
        else this.skipIf(this.v[x] !== this.v[y]);
        break;
      case 0xa000:
        this.i = nnn;
        break;
      case 0xb000: // BNNN: jump to NNN + V0
        this.pc = (nnn + this.v[0]) & ADDRESS_MASK;
        break;
      case 0xc000: // CXNN: VX = random & NN
        this.v[x] = this.random() & nn;
        break;
      case 0xd000:
        this.drawSprite(x, y, n);
        break;
      case 0xe000:
        this.executeKeyOp(opcode, x);
        break;
      case 0xf000:
        this.executeMisc(opcode, x);
        break;
      default:
        this.unknown(opcode);
    }
  }

  private executeArithmetic(opcode: number, x: number, y: number, n: number): void {
    switch (n) {
      case 0x0: // VX = VY
        this.v[x] = this.v[y];
        break;
      case 0x1: // VX |= VY
        this.v[x] = this.v[x] | this.v[y];
        break;
      case 0x2: // VX &= VY
        this.v[x] = this.v[x] & this.v[y];
        break;
      case 0x3: // VX ^= VY
        this.v[x] = this.v[x] ^ this.v[y];
        break;
      case 0x4: {
        // VX += VY, VF = carry
        const sum = this.v[x] + this.v[y];
        this.v[x] = sum & 0xff;
        this.v[0xf] = sum > 0xff ? 1 : 0;
        break;
      }
      case 0x5: {
        // VX -= VY, VF = 1 if no borrow (VX >= VY)
        const noBorrow = this.v[x] >= this.v[y] ? 1 : 0;
        this.v[x] = (this.v[x] - this.v[y]) & 0xff;
        this.v[0xf] = noBorrow;
        break;
      }
      case 0x6: {
        // VX >>= 1, VF = shifted-out bit
        const lsb = this.v[x] & 1;
        this.v[x] = this.v[x] >> 1;
        this.v[0xf] = lsb;
        break;
      }
      case 0x7: {
        // VX = VY - VX, VF = 1 if no borrow (VY >= VX)
        const noBorrow = this.v[y] >= this.v[x] ? 1 : 0;
        this.v[x] = (this.v[y] - this.v[x]) & 0xff;
        this.v[0xf] = noBorrow;
        break;
      }
      case 0xe: {
        // VX <<= 1, VF = shifted-out bit
        const msb = (this.v[x] >> 7) & 1;
        this.v[x] = (this.v[x] << 1) & 0xff;
        this.v[0xf] = msb;
        break;
      }
      default:
        this.unknown(opcode);
    }
  }

  private executeKeyOp(opcode: number, x: number): void {
    const key = this.v[x] & 0x0f;
    switch (opcode & 0x00ff) {
      case 0x9e: // EX9E: skip if key VX is pressed
        this.skipIf(this.keys[key] === 1);
        break;
      case 0xa1: // EXA1: skip if key VX is not pressed
        this.skipIf(this.keys[key] === 0);
        break;
      default:
        this.unknown(opcode);
    }
  }

  private executeMisc(opcode: number, x: number): void {
    switch (opcode & 0x00ff) {
      case 0x07: // FX07: VX = delay timer
        this.v[x] = this.delayTimer;
        break;
      case 0x0a: // FX0A: wait for a key press, store it in VX
        this.waitForKey(x);
        break;
      case 0x15: // FX15: delay timer = VX
        this.delayTimer = this.v[x];
        break;
      case 0x18: // FX18: sound timer = VX
        this.soundTimer = this.v[x];
        break;
      case 0x1e: // FX1E: I += VX
        this.i = (this.i + this.v[x]) & 0xffff;
        break;
      case 0x29: // FX29: I = address of font glyph for digit VX
        this.i = FONT_START + (this.v[x] & 0x0f) * FONT_BYTES_PER_GLYPH;
        break;
      case 0x33: // FX33: store BCD of VX at I, I+1, I+2
        this.storeBcd(x);
        break;
      case 0x55: // FX55: store V0..VX into memory at I
        for (let k = 0; k <= x; k++) {
          this.memory[(this.i + k) & ADDRESS_MASK] = this.v[k];
        }
        break;
      case 0x65: // FX65: load V0..VX from memory at I
        for (let k = 0; k <= x; k++) {
          this.v[k] = this.memory[(this.i + k) & ADDRESS_MASK];
        }
        break;
      default:
        this.unknown(opcode);
    }
  }

  private waitForKey(x: number): void {
    for (let k = 0; k < KEY_COUNT; k++) {
      if (this.keys[k] === 1) {
        this.v[x] = k;
        return;
      }
    }
    // No key down: rewind PC so this instruction runs again next cycle.
    this.pc = (this.pc - 2) & ADDRESS_MASK;
  }

  private storeBcd(x: number): void {
    const value = this.v[x];
    this.memory[this.i & ADDRESS_MASK] = Math.floor(value / 100);
    this.memory[(this.i + 1) & ADDRESS_MASK] = Math.floor(value / 10) % 10;
    this.memory[(this.i + 2) & ADDRESS_MASK] = value % 10;
  }

  private skipIf(condition: boolean): void {
    if (condition) {
      this.pc = (this.pc + 2) & ADDRESS_MASK;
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

  private drawSprite(x: number, y: number, height: number): void {
    const startX = this.v[x] % DISPLAY_WIDTH;
    const startY = this.v[y] % DISPLAY_HEIGHT;
    this.v[0xf] = 0;

    for (let row = 0; row < height; row++) {
      const spriteByte = this.memory[(this.i + row) & ADDRESS_MASK];
      const py = startY + row;
      if (py >= DISPLAY_HEIGHT) break;
      for (let col = 0; col < 8; col++) {
        if (((spriteByte >> (7 - col)) & 1) === 0) continue;
        const px = startX + col;
        if (px >= DISPLAY_WIDTH) continue;
        const index = py * DISPLAY_WIDTH + px;
        if (this.display[index] === 1) this.v[0xf] = 1;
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
