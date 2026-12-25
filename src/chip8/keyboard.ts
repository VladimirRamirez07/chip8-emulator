// Keyboard input: maps a physical QWERTY key to a CHIP-8 hex key and writes the
// pressed state into the CPU's key array. The mapping and the set() logic are
// pure and testable; attach()/detach() just wire the DOM events.
//
// CHIP-8 keypad      QWERTY keys
//   1 2 3 C            1 2 3 4
//   4 5 6 D            Q W E R
//   7 8 9 E            A S D F
//   A 0 B F            Z X C V
export const KEY_MAP: Readonly<Record<string, number>> = {
  '1': 0x1,
  '2': 0x2,
  '3': 0x3,
  '4': 0xc,
  q: 0x4,
  w: 0x5,
  e: 0x6,
  r: 0xd,
  a: 0x7,
  s: 0x8,
  d: 0x9,
  f: 0xe,
  z: 0xa,
  x: 0x0,
  c: 0xb,
  v: 0xf,
};

export class Keyboard {
  private readonly keys: Uint8Array;
  private readonly target: EventTarget;

  constructor(keys: Uint8Array, target: EventTarget = globalThis) {
    this.keys = keys;
    this.target = target;
  }

  /** Sets the pressed state for a physical key. Unknown keys are ignored and
   *  the return value reports whether the key mapped to a CHIP-8 key. */
  set(physicalKey: string, pressed: boolean): boolean {
    const chipKey = KEY_MAP[physicalKey.toLowerCase()];
    if (chipKey === undefined) {
      return false;
    }
    this.keys[chipKey] = pressed ? 1 : 0;
    return true;
  }

  attach(): void {
    this.target.addEventListener('keydown', this.onKeyDown);
    this.target.addEventListener('keyup', this.onKeyUp);
  }

  detach(): void {
    this.target.removeEventListener('keydown', this.onKeyDown);
    this.target.removeEventListener('keyup', this.onKeyUp);
  }

  private readonly onKeyDown = (event: Event): void => {
    if (this.set((event as KeyboardEvent).key, true)) {
      event.preventDefault();
    }
  };

  private readonly onKeyUp = (event: Event): void => {
    if (this.set((event as KeyboardEvent).key, false)) {
      event.preventDefault();
    }
  };
}
