// ROM loading helpers: normalize the input bytes and boot a ROM into the CPU
// (a reset followed by a load), so the UI can hand off either a Uint8Array or a
// raw ArrayBuffer from a file.
import { Cpu } from './cpu';

export function toUint8(data: Uint8Array | ArrayBuffer): Uint8Array {
  return data instanceof Uint8Array ? data : new Uint8Array(data);
}

/** Resets the CPU to a clean state and loads the given ROM into it. */
export function bootRom(cpu: Cpu, data: Uint8Array | ArrayBuffer): void {
  const rom = toUint8(data);
  cpu.reset();
  cpu.loadRom(rom);
}
