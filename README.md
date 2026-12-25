# chip8-emulator

[![CI](https://github.com/VladimirRamirez07/chip8-emulator/actions/workflows/ci.yml/badge.svg)](https://github.com/VladimirRamirez07/chip8-emulator/actions/workflows/ci.yml)
[![Deploy](https://github.com/VladimirRamirez07/chip8-emulator/actions/workflows/deploy.yml/badge.svg)](https://github.com/VladimirRamirez07/chip8-emulator/actions/workflows/deploy.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

A CHIP-8 virtual machine and emulator, written from scratch in TypeScript and
running in the browser. It implements the complete CHIP-8 instruction set and
runs real ROMs (Pong, Tetris, Space Invaders and the rest), with keyboard input,
sound and adjustable speed.

Built incrementally with a clean software development lifecycle: every feature
landed as its own tested pull request with continuous integration, documented
phase by phase. It is the second in a series of computational-science / systems
projects after a CPU ray tracer, moving into low-level emulation: how a small
computer fetches, decodes and executes instructions.

**Live demo:** https://vladimirramirez07.github.io/chip8-emulator/

![CHIP-8 emulator UI](docs/images/ui.png)

## What is CHIP-8

CHIP-8 is an interpreted virtual machine from the 1970s with 4 KB of memory, 16
registers, a 64x32 monochrome display and a 16-key hex keypad. Writing an
emulator for it means implementing that machine in software: a memory space, a
register file, a stack, timers, and the fetch-decode-execute loop over its 35
instructions.

## Features

- The full CHIP-8 instruction set (35 opcodes), including sprite drawing with
  XOR collision detection.
- Accurate machine model: 4 KB memory, V0-VF registers, index register, call
  stack, and 60 Hz delay and sound timers.
- Real-time run loop with adjustable CPU speed.
- Keyboard input mapped to the hex keypad, and sound via the Web Audio API.
- Load any ROM by file picker or drag-and-drop; pause, resume and reset.
- A built-in interactive demo (move a sprite with W/A/S/D).
- Unit-tested per opcode, with continuous integration on every push.

## Gallery

The built-in font (digits 0-F) rendered on the 64x32 display:

![Font rendered on the CHIP-8 display](docs/images/font.png)

## How it works

Each frame, the run loop executes a fixed number of CPU cycles and ticks the
timers once at 60 Hz. A cycle fetches the 16-bit instruction at the program
counter, decodes it, and executes it: arithmetic and logic on the registers,
flow control through the stack, XOR sprite drawing to the framebuffer, and
reads of the keypad and timers. The framebuffer is then drawn to a canvas.

## Controls

The 16-key hex keypad is mapped to the left of the keyboard:

    CHIP-8          Keyboard
    1 2 3 C         1 2 3 4
    4 5 6 D         Q W E R
    7 8 9 E         A S D F
    A 0 B F         Z X C V

The built-in demo moves its sprite with W (up), A (left), S (down), D (right).

## Getting started

    npm install
    npm run dev       # start the dev server

Other tasks:

    npm test          # run the test suite (Vitest)
    npm run typecheck # TypeScript type checking
    npm run build     # type-check and build for production
    npm run format    # format with Prettier

## Running ROMs

Use the "Load ROM" button, or drag a `.ch8` file onto the screen. Public-domain
CHIP-8 ROMs are widely available, for example the open-source CHIP-8 test suite
(search for "Timendus chip8-test-suite") and classic game collections.

## Project structure

    src/chip8/spec.ts      machine constants and the built-in font
    src/chip8/cpu.ts       CPU state and the fetch-decode-execute cycle
    src/chip8/display.ts   Renderer interface and the canvas renderer
    src/chip8/emulator.ts  the real-time run loop
    src/chip8/keyboard.ts  keypad mapping and input
    src/chip8/sound.ts     Web Audio beeper
    src/chip8/rom.ts       ROM loading helpers
    src/chip8/demo.ts      the built-in interactive demo program
    src/main.ts            UI wiring and entry point

## Testing and CI

    npm test          # all tests
    npm run typecheck # strict type checking

Every push and pull request runs formatting checks, type checking, the test
suite and a build through GitHub Actions. Pushes to `main` are deployed to
GitHub Pages.

## License

MIT. See `LICENSE`.
