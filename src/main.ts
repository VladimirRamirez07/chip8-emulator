// Application entry point: builds the emulator, wires the UI (load ROM, pause,
// reset, speed) and keyboard, and starts the built-in demo.
import './style.css';
import { Cpu } from './chip8/cpu';
import { CanvasRenderer } from './chip8/display';
import { Emulator } from './chip8/emulator';
import { Keyboard } from './chip8/keyboard';
import { Beeper } from './chip8/sound';
import { bootRom } from './chip8/rom';
import { DEMO_PROGRAM } from './chip8/demo';

function requireElement<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error(`element ${selector} not found`);
  }
  return el;
}

function main(): void {
  const canvas = requireElement<HTMLCanvasElement>('#screen');
  const romInput = requireElement<HTMLInputElement>('#rom-input');
  const pauseBtn = requireElement<HTMLButtonElement>('#pause-btn');
  const resetBtn = requireElement<HTMLButtonElement>('#reset-btn');
  const speedInput = requireElement<HTMLInputElement>('#speed-input');
  const status = requireElement<HTMLParagraphElement>('#status');

  const cpu = new Cpu();
  const renderer = new CanvasRenderer(canvas, { scale: 10 });
  const keyboard = new Keyboard(cpu.keys);
  keyboard.attach();
  const sound = new Beeper();
  const emulator = new Emulator(cpu, renderer, {
    cyclesPerFrame: Number(speedInput.value),
    sound,
  });

  let currentRom: Uint8Array = DEMO_PROGRAM;
  let currentName = 'Built-in demo';

  function load(rom: Uint8Array, name: string): void {
    try {
      currentRom = rom;
      currentName = name;
      bootRom(cpu, rom);
      if (!emulator.isRunning) {
        emulator.start();
      }
      setPauseLabel();
      status.textContent = `Running: ${name}`;
    } catch (error) {
      status.textContent = `Could not load ${name}: ${(error as Error).message}`;
    }
  }

  function setPauseLabel(): void {
    pauseBtn.textContent = emulator.isRunning ? 'Pause' : 'Resume';
  }

  async function loadFile(file: File): Promise<void> {
    const buffer = await file.arrayBuffer();
    load(new Uint8Array(buffer), file.name);
  }

  pauseBtn.addEventListener('click', () => {
    if (emulator.isRunning) {
      emulator.stop();
    } else {
      emulator.start();
    }
    setPauseLabel();
  });

  resetBtn.addEventListener('click', () => {
    bootRom(cpu, currentRom);
    emulator.renderFrame();
    status.textContent = `Running: ${currentName}`;
  });

  speedInput.addEventListener('input', () => {
    emulator.setCyclesPerFrame(Number(speedInput.value));
  });

  romInput.addEventListener('change', () => {
    const file = romInput.files?.[0];
    if (file) {
      void loadFile(file);
    }
  });

  canvas.addEventListener('dragover', (event) => {
    event.preventDefault();
  });
  canvas.addEventListener('drop', (event) => {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      void loadFile(file);
    }
  });

  // Boot the built-in demo.
  bootRom(cpu, DEMO_PROGRAM);
  emulator.start();
  setPauseLabel();
}

main();
