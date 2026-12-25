// The emulator run loop: ties the CPU to a renderer (and optional sound) and
// drives them in real time. Each animation frame runs a fixed number of CPU
// cycles, ticks the 60 Hz timers once, updates sound and renders. The loop logic
// (tick) is separated from requestAnimationFrame so it can be tested headlessly.
import { Cpu } from './cpu';
import type { Renderer } from './display';
import type { Sound } from './sound';

export interface EmulatorOptions {
  /** CPU instructions executed per rendered frame (~60 fps). Default 10. */
  cyclesPerFrame?: number;
  /** Optional sound output; a beep plays while the sound timer is non-zero. */
  sound?: Sound;
}

export class Emulator {
  readonly cpu: Cpu;
  private readonly renderer: Renderer;
  private readonly sound: Sound | null;
  private cyclesPerFrame: number;
  private rafId: number | null = null;
  private running = false;

  constructor(cpu: Cpu, renderer: Renderer, options: EmulatorOptions = {}) {
    this.cpu = cpu;
    this.renderer = renderer;
    this.sound = options.sound ?? null;
    this.cyclesPerFrame = Math.max(1, options.cyclesPerFrame ?? 10);
  }

  get isRunning(): boolean {
    return this.running;
  }

  get speed(): number {
    return this.cyclesPerFrame;
  }

  /** Sets how many CPU cycles run per frame (clamped to at least 1). */
  setCyclesPerFrame(cycles: number): void {
    this.cyclesPerFrame = Math.max(1, Math.floor(cycles));
  }

  /** Renders the current framebuffer once, without advancing the CPU. */
  renderFrame(): void {
    this.renderer.render(this.cpu.display);
  }

  /** Advances the machine by one frame: run cycles, tick timers, update sound, render. */
  tick(): void {
    for (let c = 0; c < this.cyclesPerFrame; c++) {
      this.cpu.step();
    }
    this.cpu.decrementTimers();
    this.sound?.setPlaying(this.cpu.soundTimer > 0);
    this.renderer.render(this.cpu.display);
  }

  start(): void {
    if (this.running) {
      return;
    }
    this.running = true;
    const loop = (): void => {
      if (!this.running) {
        return;
      }
      this.tick();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.sound?.setPlaying(false);
  }
}
