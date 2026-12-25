// A built-in interactive demo used as the default content until ROM loading
// exists. It draws the font digit "0" and moves it with the W/A/S/D keys
// (CHIP-8 keys 5/8/7/9 via the keyboard map), paced by the delay timer. It uses
// only implemented opcodes and demonstrates input, drawing and timers together.
//
// Setup:
//   0x200 A050  I = font glyph "0"
//   0x202 601E  V0 = 30 (x)
//   0x204 610F  V1 = 15 (y)
//   0x206 6E01  VE = 1 (step amount)
// Loop (0x208):
//   0x208 00E0  clear
//   0x20A D015  draw at (V0, V1)
//   0x20C 6505  V5 = 5   (up key)
//   0x20E E5A1  skip next if key 5 is NOT pressed
//   0x210 81E5  V1 -= VE
//   0x212 6808  V8 = 8   (down key)
//   0x214 E8A1  skip next if key 8 is NOT pressed
//   0x216 7101  V1 += 1
//   0x218 6707  V7 = 7   (left key)
//   0x21A E7A1  skip next if key 7 is NOT pressed
//   0x21C 80E5  V0 -= VE
//   0x21E 6909  V9 = 9   (right key)
//   0x220 E9A1  skip next if key 9 is NOT pressed
//   0x222 7001  V0 += 1
//   0x224 6302  V3 = 2
//   0x226 F315  delay timer = V3
// Wait (0x228):
//   0x228 F407  V4 = delay timer
//   0x22A 3400  skip next if V4 == 0
//   0x22C 1228  jump to wait
//   0x22E 1208  jump to loop
export const DEMO_PROGRAM = Uint8Array.from([
  0xa0, 0x50, 0x60, 0x1e, 0x61, 0x0f, 0x6e, 0x01, 0x00, 0xe0, 0xd0, 0x15, 0x65, 0x05, 0xe5, 0xa1,
  0x81, 0xe5, 0x68, 0x08, 0xe8, 0xa1, 0x71, 0x01, 0x67, 0x07, 0xe7, 0xa1, 0x80, 0xe5, 0x69, 0x09,
  0xe9, 0xa1, 0x70, 0x01, 0x63, 0x02, 0xf3, 0x15, 0xf4, 0x07, 0x34, 0x00, 0x12, 0x28, 0x12, 0x08,
]);
