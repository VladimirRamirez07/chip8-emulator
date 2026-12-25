// CHIP-8 machine specification: the fixed constants that define the virtual
// machine, plus the built-in font set. These are the foundation the CPU is
// built on in later phases.

/** Total addressable memory, in bytes. */
export const MEMORY_SIZE = 4096;

/** Display dimensions, in pixels. */
export const DISPLAY_WIDTH = 64;
export const DISPLAY_HEIGHT = 32;

/** Number of 8-bit general-purpose registers (V0..VF). */
export const REGISTER_COUNT = 16;

/** Depth of the call stack. */
export const STACK_SIZE = 16;

/** Number of keys on the hexadecimal keypad (0x0..0xF). */
export const KEY_COUNT = 16;

/** Address where program ROMs are loaded and execution begins. */
export const PROGRAM_START = 0x200;

/** Address where the built-in font set is stored in memory. */
export const FONT_START = 0x50;

/**
 * The built-in font: 16 characters (0-9, A-F), each 5 bytes tall. Programs rely
 * on these glyphs living in memory, which is why the interpreter preloads them.
 */
export const FONTSET: readonly number[] = [
  0xf0,
  0x90,
  0x90,
  0x90,
  0xf0, // 0
  0x20,
  0x60,
  0x20,
  0x20,
  0x70, // 1
  0xf0,
  0x10,
  0xf0,
  0x80,
  0xf0, // 2
  0xf0,
  0x10,
  0xf0,
  0x10,
  0xf0, // 3
  0x90,
  0x90,
  0xf0,
  0x10,
  0x10, // 4
  0xf0,
  0x80,
  0xf0,
  0x10,
  0xf0, // 5
  0xf0,
  0x80,
  0xf0,
  0x90,
  0xf0, // 6
  0xf0,
  0x10,
  0x20,
  0x40,
  0x40, // 7
  0xf0,
  0x90,
  0xf0,
  0x90,
  0xf0, // 8
  0xf0,
  0x90,
  0xf0,
  0x10,
  0xf0, // 9
  0xf0,
  0x90,
  0xf0,
  0x90,
  0x90, // A
  0xe0,
  0x90,
  0xe0,
  0x90,
  0xe0, // B
  0xf0,
  0x80,
  0x80,
  0x80,
  0xf0, // C
  0xe0,
  0x90,
  0x90,
  0x90,
  0xe0, // D
  0xf0,
  0x80,
  0xf0,
  0x80,
  0xf0, // E
  0xf0,
  0x80,
  0xf0,
  0x80,
  0x80, // F
];
