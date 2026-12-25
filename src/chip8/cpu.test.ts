import { describe, it, expect } from 'vitest';
import { Cpu } from './cpu';
import {
  MEMORY_SIZE,
  REGISTER_COUNT,
  DISPLAY_WIDTH,
  DISPLAY_HEIGHT,
  PROGRAM_START,
  FONT_START,
  FONTSET,
} from './spec';

describe('Cpu initial state', () => {
  it('starts with the program counter at 0x200 and everything else cleared', () => {
    const cpu = new Cpu();
    expect(cpu.pc).toBe(PROGRAM_START);
    expect(cpu.i).toBe(0);
    expect(cpu.sp).toBe(0);
    expect(cpu.delayTimer).toBe(0);
    expect(cpu.soundTimer).toBe(0);
    expect(cpu.memory).toHaveLength(MEMORY_SIZE);
    expect(cpu.v).toHaveLength(REGISTER_COUNT);
    expect(Array.from(cpu.v).every((x) => x === 0)).toBe(true);
    expect(cpu.display).toHaveLength(DISPLAY_WIDTH * DISPLAY_HEIGHT);
    expect(Array.from(cpu.display).every((x) => x === 0)).toBe(true);
  });

  it('loads the font set into memory at 0x50', () => {
    const cpu = new Cpu();
    for (let i = 0; i < FONTSET.length; i++) {
      expect(cpu.memory[FONT_START + i]).toBe(FONTSET[i]);
    }
  });
});

describe('Cpu.loadRom', () => {
  it('copies the ROM into memory starting at 0x200', () => {
    const cpu = new Cpu();
    const rom = Uint8Array.from([0x12, 0x34, 0xab, 0xcd]);
    cpu.loadRom(rom);
    expect(cpu.memory[PROGRAM_START]).toBe(0x12);
    expect(cpu.memory[PROGRAM_START + 1]).toBe(0x34);
    expect(cpu.memory[PROGRAM_START + 2]).toBe(0xab);
    expect(cpu.memory[PROGRAM_START + 3]).toBe(0xcd);
  });

  it('does not touch the font area below 0x200', () => {
    const cpu = new Cpu();
    cpu.loadRom(Uint8Array.from([0xff]));
    expect(cpu.memory[FONT_START]).toBe(FONTSET[0]);
  });

  it('throws when the ROM is too large to fit', () => {
    const cpu = new Cpu();
    const tooBig = new Uint8Array(MEMORY_SIZE - PROGRAM_START + 1);
    expect(() => cpu.loadRom(tooBig)).toThrow(/too large/i);
  });
});

describe('Cpu.decrementTimers', () => {
  it('counts down the delay and sound timers to zero but not below', () => {
    const cpu = new Cpu();
    cpu.delayTimer = 2;
    cpu.soundTimer = 1;
    cpu.decrementTimers();
    expect(cpu.delayTimer).toBe(1);
    expect(cpu.soundTimer).toBe(0);
    cpu.decrementTimers();
    expect(cpu.delayTimer).toBe(0);
    expect(cpu.soundTimer).toBe(0);
  });
});

describe('Cpu.reset', () => {
  it('restores initial state and reloads the font after mutation', () => {
    const cpu = new Cpu();
    cpu.v[0] = 0x55;
    cpu.i = 0x300;
    cpu.pc = 0x400;
    cpu.sp = 3;
    cpu.delayTimer = 10;
    cpu.display[0] = 1;
    cpu.memory[FONT_START] = 0x00;

    cpu.reset();

    expect(cpu.v[0]).toBe(0);
    expect(cpu.i).toBe(0);
    expect(cpu.pc).toBe(PROGRAM_START);
    expect(cpu.sp).toBe(0);
    expect(cpu.delayTimer).toBe(0);
    expect(cpu.display[0]).toBe(0);
    expect(cpu.memory[FONT_START]).toBe(FONTSET[0]);
  });
});

describe('Cpu.clearDisplay', () => {
  it('turns every pixel off', () => {
    const cpu = new Cpu();
    cpu.display.fill(1);
    cpu.clearDisplay();
    expect(Array.from(cpu.display).every((x) => x === 0)).toBe(true);
  });
});
