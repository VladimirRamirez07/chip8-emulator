# chip8-emulator

A CHIP-8 virtual machine and emulator built from scratch in TypeScript, running in
the browser. Built incrementally with a clean software development lifecycle:
tested increments, continuous integration and a documented roadmap.

This is the second in a series of computational-science / systems projects, after
the Go ray tracer, meant to broaden a portfolio into low-level systems work: here,
emulating how a small computer fetches, decodes and executes instructions.

## Status

Phase 0 - Foundation. Tooling (Vite + TypeScript + Vitest), project structure, the
CHIP-8 machine specification (memory, display, registers, font set) and CI are in
place.

## Requirements

- Node.js 20 or newer

## Getting started

    npm install
    npm run dev       # start the dev server

Other tasks:

    npm test          # run the test suite (Vitest)
    npm run typecheck # TypeScript type checking
    npm run build     # type-check and build for production
    npm run format    # format the code with Prettier

## Roadmap

See `docs/ROADMAP.md`.

## License

MIT. See `LICENSE`.
