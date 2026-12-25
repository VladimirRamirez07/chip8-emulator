import { describe, it, expect } from 'vitest';
import { Emulator } from './emulator';
import { Cpu } from './cpu';
import { DEMO_PROGRAM } from './demo';
import type { Renderer } from './display';

class FakeRenderer implements Renderer {
  frames = 0;
  last: Uint8Array | null = null;
  render(display: Uint8Array): void {
    this.frames++;
    this.last = display;
  }
}

describe('Emulator.tick', () => {
  it('runs the CPU, ticks the timers once, and renders the framebuffer', () => {
    const cpu = new Cpu();
    cpu.loadRom(Uint8Array.from([0x12, 0x00])); // jump-to-self: a safe infinite loop
    cpu.delayTimer = 3;
    const renderer = new FakeRenderer();
    const emu = new Emulator(cpu, renderer, { cyclesPerFrame: 5 });

    emu.tick();
    expect(renderer.frames).toBe(1);
    expect(renderer.last).toBe(cpu.display);
    expect(cpu.delayTimer).toBe(2);

    emu.tick();
    expect(cpu.delayTimer).toBe(1);
    expect(renderer.frames).toBe(2);
  });

  it('starts not running', () => {
    const emu = new Emulator(new Cpu(), new FakeRenderer());
    expect(emu.isRunning).toBe(false);
  });
});

describe('built-in demo program', () => {
  it('runs end to end: the sprite advances and pixels light up', () => {
    const cpu = new Cpu();
    cpu.loadRom(DEMO_PROGRAM);
    const emu = new Emulator(cpu, new FakeRenderer(), { cyclesPerFrame: 15 });
    for (let frame = 0; frame < 30; frame++) {
      emu.tick();
    }
    expect(cpu.v[0]).toBeGreaterThan(0); // the sprite moved right
    expect(Array.from(cpu.display).some((p) => p === 1)).toBe(true); // something drawn
  });
});
