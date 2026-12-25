// Sound output: a single square-wave beep that plays while the sound timer is
// non-zero. The Sound interface lets the emulator stay testable; Beeper is the
// Web Audio implementation.
export interface Sound {
  setPlaying(on: boolean): void;
}

export class Beeper implements Sound {
  private readonly frequency: number;
  private context: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private playing = false;

  constructor(frequency = 440) {
    this.frequency = frequency;
  }

  setPlaying(on: boolean): void {
    if (on === this.playing) {
      return;
    }
    this.playing = on;
    if (on) {
      this.startTone();
    } else {
      this.stopTone();
    }
  }

  private ensureContext(): AudioContext {
    if (!this.context) {
      this.context = new AudioContext();
    }
    if (this.context.state === 'suspended') {
      void this.context.resume();
    }
    return this.context;
  }

  private startTone(): void {
    const ctx = this.ensureContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = this.frequency;
    gain.gain.value = 0.05;
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start();
    this.oscillator = oscillator;
    this.gain = gain;
  }

  private stopTone(): void {
    this.oscillator?.stop();
    this.oscillator?.disconnect();
    this.gain?.disconnect();
    this.oscillator = null;
    this.gain = null;
  }
}
