import { describe, it, expect } from 'vitest';
import {
  MEMORY_SIZE,
  DISPLAY_WIDTH,
  DISPLAY_HEIGHT,
  REGISTER_COUNT,
  STACK_SIZE,
  KEY_COUNT,
  PROGRAM_START,
  FONT_START,
  FONTSET,
} from './spec';

describe('CHIP-8 spec', () => {
  it('defines the standard machine sizes', () => {
    expect(MEMORY_SIZE).toBe(4096);
    expect(DISPLAY_WIDTH).toBe(64);
    expect(DISPLAY_HEIGHT).toBe(32);
    expect(REGISTER_COUNT).toBe(16);
    expect(STACK_SIZE).toBe(16);
    expect(KEY_COUNT).toBe(16);
  });

  it('loads programs at 0x200 and the font at 0x50', () => {
    expect(PROGRAM_START).toBe(0x200);
    expect(FONT_START).toBe(0x50);
  });

  it('has a 16-character font of 5 bytes each (80 bytes of valid byte values)', () => {
    expect(FONTSET).toHaveLength(16 * 5);
    expect(FONTSET.every((b) => Number.isInteger(b) && b >= 0 && b <= 0xff)).toBe(true);
  });
});
