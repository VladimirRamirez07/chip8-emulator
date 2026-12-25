// The emulator run loop: ties the CPU to a renderer and drives them in real time.
// Each animation frame runs a fixed number of CPU cycles, ticks the 60 Hz timers
// once, and renders. The loop logic (tick) is separated from requestAnimationFrame
// so it can be tested without a browser.
import { Cpu } from './cpu';
import type { Renderer } from './display';

export interface EmulatorOptions {
  /** CPU instructions executed per rendered frame (~60 fps). Default 10. */
  cyclesPerFrame?: number;
}

export class Emulator {
  readonly cpu: Cpu;
  private readonly renderer: Renderer;
  private readonly cyclesPerFrame: number;
  private rafId: number | null = null;
  private running = false;

  constructor(cpu: Cpu, renderer: Renderer, options: EmulatorOptions = {}) {
    this.cpu = cpu;
    this.renderer = renderer;
    this.cyclesPerFrame = options.cyclesPerFrame ?? 10;
  }

  get isRunning(): boolean {
    return this.running;
  }

  /** Advances the machine by one frame: run cycles, tick timers, render. */
  tick(): void {
    for (let c = 0; c < this.cyclesPerFrame; c++) {
      this.cpu.step();
    }
    this.cpu.decrementTimers();
    this.renderer.render(this.cpu.display);
  }

  /** Starts the real-time loop. */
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

  /** Stops the real-time loop. */
  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
