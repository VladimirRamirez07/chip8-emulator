# Roadmap

The emulator is built in small, verifiable phases. Each phase ends with passing
tests and a commit; feature phases are developed on their own branch and merged
through a pull request.

- [x] Phase 0 - Foundation: tooling (Vite, TypeScript, Vitest), project layout,
      the CHIP-8 machine spec and font, and CI.
- [x] Phase 1 - CPU state: memory, registers, stack, timers and display buffer,
      with ROM loading and reset.
- [ ] Phase 2 - Instruction cycle: fetch/decode and the core opcodes, including
      the DXYN sprite-draw instruction.
- [ ] Phase 3 - Full instruction set: arithmetic/logic, skips, timers, input and
      the FX group, with per-opcode tests.
- [ ] Phase 4 - Display and timing: canvas renderer, 60 Hz timers and the run loop.
- [ ] Phase 5 - Input and sound: keypad mapping and a beep via the Web Audio API.
- [ ] Phase 6 - UI: ROM loading, and pause / reset / speed controls.
- [ ] Phase 7 - Polish and deploy: tuned UI, GitHub Pages deployment and a README
      gallery with a live demo link.
