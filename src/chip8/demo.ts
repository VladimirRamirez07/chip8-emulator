// A built-in demo program used as the default content until ROM loading exists.
// It moves the font digit "0" across the screen, pacing the motion with the
// delay timer. It uses only implemented opcodes.
//
// 0x200: A050  I = font glyph "0"
// 0x202: 610C  V1 = 12 (y)
// 0x204: 00E0  clear screen        <- loop start
// 0x206: D015  draw sprite at (V0, V1)
// 0x208: 7001  V0 += 1
// 0x20A: 6303  V3 = 3
// 0x20C: F315  delay timer = V3
// 0x20E: F407  V4 = delay timer    <- wait loop
// 0x210: 3400  skip next if V4 == 0
// 0x212: 120E  jump to wait loop
// 0x214: 1204  jump to loop start
export const DEMO_PROGRAM = Uint8Array.from([
  0xa0, 0x50, 0x61, 0x0c, 0x00, 0xe0, 0xd0, 0x15, 0x70, 0x01, 0x63, 0x03, 0xf3, 0x15, 0xf4, 0x07,
  0x34, 0x00, 0x12, 0x0e, 0x12, 0x04,
]);
