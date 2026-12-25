// Application entry point: wires the canvas to the emulator and starts the loop
// running the built-in demo. ROM loading from the UI arrives in a later phase.
import { Cpu } from './chip8/cpu';
import { CanvasRenderer } from './chip8/display';
import { Emulator } from './chip8/emulator';
import { DEMO_PROGRAM } from './chip8/demo';

function main(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#screen');
  if (!canvas) {
    throw new Error('canvas element #screen not found');
  }

  const cpu = new Cpu();
  cpu.loadRom(DEMO_PROGRAM);

  const renderer = new CanvasRenderer(canvas, { scale: 12 });
  const emulator = new Emulator(cpu, renderer, { cyclesPerFrame: 12 });
  emulator.start();
}

main();
