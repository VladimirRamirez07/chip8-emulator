import { describe, it, expect } from 'vitest';
import { bootRom, toUint8 } from './rom';
import { Cpu } from './cpu';
import { PROGRAM_START } from './spec';

describe('toUint8', () => {
  it('passes a Uint8Array through and wraps an ArrayBuffer', () => {
    const arr = Uint8Array.from([1, 2, 3]);
    expect(toUint8(arr)).toBe(arr);
    const buf = new Uint8Array([4, 5, 6]).buffer;
    expect(Array.from(toUint8(buf))).toEqual([4, 5, 6]);
  });
});

describe('bootRom', () => {
  it('resets the CPU, then loads the ROM at 0x200', () => {
    const cpu = new Cpu();
    cpu.v[0] = 0x99;
    cpu.pc = 0x400;
    bootRom(cpu, Uint8Array.from([0xaa, 0xbb]));
    expect(cpu.pc).toBe(PROGRAM_START);
    expect(cpu.v[0]).toBe(0);
    expect(cpu.memory[PROGRAM_START]).toBe(0xaa);
    expect(cpu.memory[PROGRAM_START + 1]).toBe(0xbb);
  });

  it('accepts an ArrayBuffer', () => {
    const cpu = new Cpu();
    bootRom(cpu, new Uint8Array([0x12, 0x34]).buffer);
    expect(cpu.memory[PROGRAM_START]).toBe(0x12);
  });
});
