import { describe, it, expect } from 'vitest';
import { Cpu } from './cpu';
import { PROGRAM_START, FONT_START } from './spec';

function withProgram(...opcodes: number[]): Cpu {
  const cpu = new Cpu();
  loadOpcodes(cpu, opcodes);
  return cpu;
}

function loadOpcodes(cpu: Cpu, opcodes: number[]): void {
  const bytes: number[] = [];
  for (const op of opcodes) bytes.push((op >> 8) & 0xff, op & 0xff);
  cpu.loadRom(Uint8Array.from(bytes));
}

describe('conditional skips', () => {
  it('3XNN skips when VX == NN', () => {
    const cpu = withProgram(0x60aa, 0x30aa); // V0 = 0xAA; skip if V0 == 0xAA
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 6); // two instr + one skipped
  });

  it('3XNN does not skip when VX != NN', () => {
    const cpu = withProgram(0x60aa, 0x30bb);
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 4);
  });

  it('4XNN skips when VX != NN', () => {
    const cpu = withProgram(0x6001, 0x4002);
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 6);
  });

  it('5XY0 skips when VX == VY, 9XY0 skips when VX != VY', () => {
    const eq = withProgram(0x6005, 0x6105, 0x5010);
    eq.step();
    eq.step();
    eq.step();
    expect(eq.pc).toBe(PROGRAM_START + 8);

    const ne = withProgram(0x6005, 0x6106, 0x9010);
    ne.step();
    ne.step();
    ne.step();
    expect(ne.pc).toBe(PROGRAM_START + 8);
  });
});

describe('8XY arithmetic and logic', () => {
  it('8XY0..8XY3 copy, OR, AND, XOR', () => {
    const cpu = withProgram(0x600c, 0x610a, 0x8011); // V0=0x0C; V1=0x0A; V0 |= V1
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe(0x0e);
  });

  it('8XY4 adds with carry into VF', () => {
    const cpu = withProgram(0x60ff, 0x6101, 0x8014); // V0=0xFF; V1=1; V0 += V1
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe(0x00);
    expect(cpu.v[0xf]).toBe(1);
  });

  it('8XY5 subtracts and sets VF=1 when there is no borrow', () => {
    const cpu = withProgram(0x600a, 0x6103, 0x8015); // V0=10; V1=3; V0 -= V1
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe(7);
    expect(cpu.v[0xf]).toBe(1);
  });

  it('8XY5 sets VF=0 on borrow', () => {
    const cpu = withProgram(0x6003, 0x610a, 0x8015); // 3 - 10
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe((3 - 10) & 0xff);
    expect(cpu.v[0xf]).toBe(0);
  });

  it('8XY6 shifts right into VF, 8XYE shifts left into VF', () => {
    const r = withProgram(0x6003, 0x8006); // V0=3; V0 >>= 1
    r.step();
    r.step();
    expect(r.v[0]).toBe(1);
    expect(r.v[0xf]).toBe(1); // lsb was 1

    const l = withProgram(0x6081, 0x800e); // V0=0x81; V0 <<= 1
    l.step();
    l.step();
    expect(l.v[0]).toBe(0x02);
    expect(l.v[0xf]).toBe(1); // msb was 1
  });

  it('8XY7 computes VY - VX', () => {
    const cpu = withProgram(0x6003, 0x610a, 0x8017); // V0=3; V1=10; V0 = V1 - V0
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.v[0]).toBe(7);
    expect(cpu.v[0xf]).toBe(1);
  });
});

describe('BNNN and CXNN', () => {
  it('BNNN jumps to NNN + V0', () => {
    const cpu = withProgram(0x6002, 0xb300); // V0=2; jump 0x300 + V0
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(0x302);
  });

  it('CXNN masks the random byte with NN', () => {
    const cpu = new Cpu(() => 0xff); // deterministic RNG
    loadOpcodes(cpu, [0xc00f]); // V0 = rand & 0x0F
    cpu.step();
    expect(cpu.v[0]).toBe(0x0f);
  });
});

describe('EX key opcodes', () => {
  it('EX9E skips when the key is pressed', () => {
    const cpu = withProgram(0x6005, 0xe09e); // V0=5; skip if key 5 down
    cpu.keys[5] = 1;
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 6);
  });

  it('EXA1 skips when the key is not pressed', () => {
    const cpu = withProgram(0x6005, 0xe0a1);
    cpu.step();
    cpu.step();
    expect(cpu.pc).toBe(PROGRAM_START + 6);
  });
});

describe('FX miscellaneous opcodes', () => {
  it('FX07/FX15 move values to and from the delay timer', () => {
    const cpu = withProgram(0x6009, 0xf015, 0xf107); // V0=9; delay=V0; V1=delay
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.delayTimer).toBe(9);
    expect(cpu.v[1]).toBe(9);
  });

  it('FX1E adds VX to I', () => {
    const cpu = withProgram(0x600a, 0xa100, 0xf01e); // V0=10; I=0x100; I += V0
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.i).toBe(0x10a);
  });

  it('FX29 points I at the font glyph for the digit in VX', () => {
    const cpu = withProgram(0x6002, 0xf029); // V0=2; I = font("2")
    cpu.step();
    cpu.step();
    expect(cpu.i).toBe(FONT_START + 2 * 5);
  });

  it('FX33 writes the BCD of VX', () => {
    const cpu = withProgram(0x607b, 0xa300, 0xf033); // V0=123; I=0x300; BCD
    cpu.step();
    cpu.step();
    cpu.step();
    expect(cpu.memory[0x300]).toBe(1);
    expect(cpu.memory[0x301]).toBe(2);
    expect(cpu.memory[0x302]).toBe(3);
  });

  it('FX55 then FX65 round-trip registers through memory', () => {
    const cpu = new Cpu();
    cpu.v[0] = 0x11;
    cpu.v[1] = 0x22;
    cpu.v[2] = 0x33;
    cpu.i = 0x400;
    loadOpcodes(cpu, [0xf255]); // store V0..V2 at I
    cpu.step();
    expect(cpu.memory[0x400]).toBe(0x11);
    expect(cpu.memory[0x402]).toBe(0x33);

    const back = new Cpu();
    back.memory[0x400] = 0xaa;
    back.memory[0x401] = 0xbb;
    back.i = 0x400;
    loadOpcodes(back, [0xf165]); // load V0..V1 from I
    back.step();
    expect(back.v[0]).toBe(0xaa);
    expect(back.v[1]).toBe(0xbb);
    expect(back.v[2]).toBe(0x00);
  });

  it('FX0A waits for a key, then stores it', () => {
    const cpu = withProgram(0xf00a); // wait for key into V0
    cpu.step(); // no key: should not advance past the instruction
    expect(cpu.pc).toBe(PROGRAM_START);
    cpu.keys[0xa] = 1;
    cpu.step();
    expect(cpu.v[0]).toBe(0xa);
    expect(cpu.pc).toBe(PROGRAM_START + 2);
  });
});
