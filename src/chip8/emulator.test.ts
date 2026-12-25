import { describe, it, expect } from 'vitest';
import { Emulator } from './emulator';
import { Cpu } from './cpu';
import { DEMO_PROGRAM } from './demo';
import type { Renderer } from './display';
import type { Sound } from './sound';

class FakeRenderer implements Renderer {
  frames = 0;
  last: Uint8Array | null = null;
  render(display: Uint8Array): void {
    this.frames++;
    this.last = display;
  }
}

class FakeSound implements Sound {
  playing = false;
  setPlaying(on: boolean): void {
    this.playing = on;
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
  });

  it('drives sound from the sound timer', () => {
    const cpu = new Cpu();
    cpu.loadRom(Uint8Array.from([0x12, 0x00]));
    cpu.soundTimer = 2;
    const sound = new FakeSound();
    const emu = new Emulator(cpu, new FakeRenderer(), { cyclesPerFrame: 1, sound });

    emu.tick(); // 2 -> 1, still playing
    expect(sound.playing).toBe(true);
    emu.tick(); // 1 -> 0, stops
    expect(sound.playing).toBe(false);
  });

  it('starts not running', () => {
    const emu = new Emulator(new Cpu(), new FakeRenderer());
    expect(emu.isRunning).toBe(false);
  });

  it('clamps the speed to at least one cycle per frame', () => {
    const emu = new Emulator(new Cpu(), new FakeRenderer(), { cyclesPerFrame: 7 });
    expect(emu.speed).toBe(7);
    emu.setCyclesPerFrame(0);
    expect(emu.speed).toBe(1);
    emu.setCyclesPerFrame(25);
    expect(emu.speed).toBe(25);
  });
});

describe('interactive demo program', () => {
  function run(frames: number, setup?: (cpu: Cpu) => void): Cpu {
    const cpu = new Cpu();
    cpu.loadRom(DEMO_PROGRAM);
    setup?.(cpu);
    const emu = new Emulator(cpu, new FakeRenderer(), { cyclesPerFrame: 25 });
    for (let f = 0; f < frames; f++) {
      emu.tick();
    }
    return cpu;
  }

  it('stays put when no key is pressed', () => {
    const cpu = run(30);
    expect(cpu.v[0]).toBe(30); // starting x
    expect(cpu.v[1]).toBe(15); // starting y
    expect(Array.from(cpu.display).some((p) => p === 1)).toBe(true);
  });

  it('moves right while the right key (9) is held', () => {
    const cpu = run(30, (c) => {
      c.keys[0x9] = 1;
    });
    expect(cpu.v[0]).toBeGreaterThan(30);
  });

  it('moves up while the up key (5) is held', () => {
    const cpu = run(30, (c) => {
      c.keys[0x5] = 1;
    });
    expect(cpu.v[1]).toBeLessThan(15);
  });
});
