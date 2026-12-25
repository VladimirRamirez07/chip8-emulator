import { describe, it, expect } from 'vitest';
import { Cpu } from './cpu';
import { PROGRAM_START, FONT_START, DISPLAY_WIDTH } from './spec';

/** Builds a CPU with the given opcodes loaded as the program. */
function withProgram(...opcodes: number[]): Cpu {
  const cpu = new Cpu();
  const bytes: number[] = [];
  for (const op of opcodes) {
    bytes.push((op >> 8) & 0xff, op & 0xff);
  }
  cpu.loadRom(Uint8Array.from(bytes));
  return cpu;
}

describe('fetch/decode cycle', () => {
  it('advances PC by two for a normal instruction', () => {
    const cpu = withProgram(0x6a42); // VA = 0x42
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 2);
  });

  it('throws on an unknown opcode', () => {
    const cpu = withProgram(0xf0ff);
    expect(() => cpu.step()).toThrow(/unknown opcode/i);
  });
});

describe('core opcodes', () => {
  it('6XNN sets VX', () => {
    const cpu = withProgram(0x6a42);
    cpu.step();
    expect(cpu.v[0xa]).toBe(0x42);
  });

  it('7XNN adds to VX and wraps without a carry flag', () => {
    const cpu = withProgram(0x60ff, 0x7001); // V0 = 0xFF; V0 += 1
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe(0x00);
    expect(cpu.v[0xf]).toBe(0); // no carry set by 7XNN
  });

  it('ANNN sets the index register', () => {
    const cpu = withProgram(0xa123);
    cpu.step();
    expect(cpu.i).toBe(0x123);
  });

  it('1NNN jumps', () => {
    const cpu = withProgram(0x1234);
    cpu.step();
    expect(cpu.pc).toBe(0x234);
  });

  it('2NNN calls and 00EE returns', () => {
    const cpu = new Cpu();
    cpu.loadRom(Uint8Array.from([0x23, 0x00])); // 0x200: call 0x300
    cpu.memory[0x300] = 0x00;
    cpu.memory[0x301] = 0xee; // 0x300: return
    cpu.step(); // call
    expect(cpu.pc).toBe(0x300);
    expect(cpu.sp).toBe(1);
    expect(cpu.stack[0]).toBe(PROGRAM_START + 2);
    cpu.step(); // return
    expect(cpu.pc).toBe(PROGRAM_START + 2);
    expect(cpu.sp).toBe(0);
  });

  it('00EE underflows the stack as an error', () => {
    const cpu = withProgram(0x00ee);
    expect(() => cpu.step()).toThrow(/underflow/i);
  });

  it('00E0 clears the display', () => {
    const cpu = withProgram(0x00e0);
    cpu.display.fill(1);
    cpu.step();
    expect(Array.from(cpu.display).every((p) => p === 0)).toBe(true);
  });
});

describe('DXYN sprite drawing', () => {
  it('draws the font glyph "0" and reports no collision', () => {
    // I -> font "0" (0xF0,0x90,0x90,0x90,0xF0); draw 5 rows at (0,0).
    const cpu = withProgram(0xa050, 0x6000, 0x6100, 0xd015);
    cpu.i = FONT_START; // set directly; ANNN below also covers it
    cpu.step(); // ANNN 0x050
    cpu.step(); // V0 = 0
    cpu.step(); // V1 = 0
    cpu.step(); // draw

    // Top row is 0xF0 = 1111 0000: first four pixels on.
    expect(cpu.display[0]).toBe(1);
    expect(cpu.display[1]).toBe(1);
    expect(cpu.display[2]).toBe(1);
    expect(cpu.display[3]).toBe(1);
    expect(cpu.display[4]).toBe(0);
    // Second row is 0x90 = 1001 0000.
    expect(cpu.display[DISPLAY_WIDTH + 0]).toBe(1);
    expect(cpu.display[DISPLAY_WIDTH + 1]).toBe(0);
    expect(cpu.display[DISPLAY_WIDTH + 3]).toBe(1);
    expect(cpu.v[0xf]).toBe(0);
  });

  it('sets VF on collision and XORs pixels off when drawn twice', () => {
    const cpu = withProgram(0xa050, 0x6000, 0x6100, 0xd015, 0xd015);
    cpu.step(); // I = font "0"
    cpu.step(); // V0 = 0
    cpu.step(); // V1 = 0
    cpu.step(); // draw (on)
    cpu.step(); // draw again (off)
    expect(cpu.v[0xf]).toBe(1); // collision
    expect(Array.from(cpu.display).every((p) => p === 0)).toBe(true);
  });
});
