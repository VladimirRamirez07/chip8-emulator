import { describe, it, expect } from 'vitest';
import { KEY_MAP, Keyboard } from './keyboard';
import { KEY_COUNT } from './spec';

describe('KEY_MAP', () => {
  it('maps 16 physical keys to the 16 distinct CHIP-8 keys 0x0..0xF', () => {
    const values = Object.values(KEY_MAP);
    expect(values).toHaveLength(KEY_COUNT);
    expect(new Set(values).size).toBe(KEY_COUNT);
    for (let k = 0; k < KEY_COUNT; k++) {
      expect(values).toContain(k);
    }
  });
});

describe('Keyboard.set', () => {
  it('writes the pressed state for a mapped key (case-insensitive)', () => {
    const keys = new Uint8Array(KEY_COUNT);
    const kb = new Keyboard(keys);
    expect(kb.set('Q', true)).toBe(true); // Q -> 0x4
    expect(keys[0x4]).toBe(1);
    kb.set('q', false);
    expect(keys[0x4]).toBe(0);
  });

  it('ignores unmapped keys', () => {
    const keys = new Uint8Array(KEY_COUNT);
    const kb = new Keyboard(keys);
    expect(kb.set('Enter', true)).toBe(false);
    expect(Array.from(keys).every((x) => x === 0)).toBe(true);
  });
});
