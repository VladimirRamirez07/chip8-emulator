// Application entry point: wires the canvas, keyboard and sound to the emulator
// and starts the loop running the built-in interactive demo (move with W/A/S/D).
// ROM loading from the UI arrives in a later phase.
import { Cpu } from './chip8/cpu';
import { CanvasRenderer } from './chip8/display';
import { Emulator } from './chip8/emulator';
import { Keyboard } from './chip8/keyboard';
import { Beeper } from './chip8/sound';
import { DEMO_PROGRAM } from './chip8/demo';

function main(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#screen');
  if (!canvas) {
    throw new Error('canvas element #screen not found');
  }

  const cpu = new Cpu();
  cpu.loadRom(DEMO_PROGRAM);

  const renderer = new CanvasRenderer(canvas, { scale: 12 });
  const keyboard = new Keyboard(cpu.keys);
  keyboard.attach();
  const sound = new Beeper();

  const emulator = new Emulator(cpu, renderer, { cyclesPerFrame: 20, sound });
  emulator.start();
}

main();
