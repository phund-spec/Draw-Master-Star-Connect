export type InstrumentType = 'tranh' | 'harp' | 'celesta';
export type ScaleType = 'diatonic' | 'pentatonic';

export interface NoteInfo {
  litCount: number;
  solfege: string;
  octaveLabel: string;
  freq: number;
}

interface ScaleEntry {
  solfege: string;
  octave: number;
  freq: number;
}

// Standard concert pitch (A4 = 440Hz), starting at C4 (Đô)
const DIATONIC_SCALE: ScaleEntry[] = [
  { solfege: 'Đô', octave: 1, freq: 261.63 },   // 1: C4
  { solfege: 'Rê', octave: 1, freq: 293.66 },   // 2: D4
  { solfege: 'Mi', octave: 1, freq: 329.63 },   // 3: E4
  { solfege: 'Fa', octave: 1, freq: 349.23 },   // 4: F4
  { solfege: 'Sol', octave: 1, freq: 392.0 },   // 5: G4
  { solfege: 'La', octave: 1, freq: 440.0 },    // 6: A4
  { solfege: 'Si', octave: 1, freq: 493.88 },   // 7: B4
  { solfege: 'Đô', octave: 2, freq: 523.25 },   // 8: C5
  { solfege: 'Rê', octave: 2, freq: 587.33 },   // 9: D5
  { solfege: 'Mi', octave: 2, freq: 659.25 },   // 10: E5
  { solfege: 'Fa', octave: 2, freq: 698.46 },   // 11: F5
  { solfege: 'Sol', octave: 2, freq: 783.99 },  // 12: G5
  { solfege: 'La', octave: 2, freq: 880.0 },    // 13: A5
  { solfege: 'Si', octave: 2, freq: 987.77 },   // 14: B5
  { solfege: 'Đô', octave: 3, freq: 1046.5 },   // 15: C6
];

const PENTATONIC_SCALE: ScaleEntry[] = [
  { solfege: 'Đô', octave: 1, freq: 261.63 },   // 1: C4
  { solfege: 'Rê', octave: 1, freq: 293.66 },   // 2: D4
  { solfege: 'Mi', octave: 1, freq: 329.63 },   // 3: E4
  { solfege: 'Sol', octave: 1, freq: 392.0 },   // 4: G4
  { solfege: 'La', octave: 1, freq: 440.0 },    // 5: A4
  { solfege: 'Đô', octave: 2, freq: 523.25 },   // 6: C5
  { solfege: 'Rê', octave: 2, freq: 587.33 },   // 7: D5
  { solfege: 'Mi', octave: 2, freq: 659.25 },   // 8: E5
  { solfege: 'Sol', octave: 2, freq: 783.99 },  // 9: G5
  { solfege: 'La', octave: 2, freq: 880.0 },    // 10: A5
  { solfege: 'Đô', octave: 3, freq: 1046.5 },   // 11: C6
  { solfege: 'Rê', octave: 3, freq: 1174.66 },  // 12: D6
  { solfege: 'Mi', octave: 3, freq: 1318.51 },  // 13: E6
  { solfege: 'Sol', octave: 3, freq: 1567.98 }, // 14: G6
  { solfege: 'La', octave: 3, freq: 1760.0 },   // 15: A6
];

export function getNoteForLitCount(litCount: number, scale: ScaleType): NoteInfo {
  const table = scale === 'pentatonic' ? PENTATONIC_SCALE : DIATONIC_SCALE;
  const clampedIndex = Math.max(0, litCount - 1);
  const baseEntry = table[clampedIndex % table.length];
  const extraOctaves = Math.floor(clampedIndex / table.length);
  const freq = baseEntry.freq * Math.pow(2, extraOctaves);
  const octaveNum = baseEntry.octave + extraOctaves;
  const octaveLabel = octaveNum > 1 ? `${baseEntry.solfege}${octaveNum}` : baseEntry.solfege;

  return {
    litCount,
    solfege: baseEntry.solfege,
    octaveLabel,
    freq,
  };
}

export function getScaleLabelsForStarCount(starCount: number, scale: ScaleType): NoteInfo[] {
  const notes: NoteInfo[] = [];
  for (let i = 1; i <= starCount; i++) {
    notes.push(getNoteForLitCount(i, scale));
  }
  return notes;
}

class HarpSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private muted = false;

  private bgmRunning = false;
  private bgmEnabled = true;
  private bgmVolume = 0.45;
  private bgmTimerId: number | null = null;
  private bgmChordIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.76;
      this.dryGain.connect(this.masterGain);

      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = 0.42;
      this.wetGain.connect(this.masterGain);

      this.reverbNode = this.createSpaceReverb(this.ctx, 2.4, 2.6);
      this.reverbNode.connect(this.wetGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmEnabled ? this.bgmVolume : 0;
      this.bgmGain.connect(this.masterGain);
      const bgmWetSend = this.ctx.createGain();
      bgmWetSend.gain.value = 0.55;
      this.bgmGain.connect(bgmWetSend);
      bgmWetSend.connect(this.reverbNode);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private createSpaceReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channelData = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const t = i / length;
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, decay);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    this.ensureContext();
    if (this.bgmEnabled && !this.bgmRunning) {
      this.startSpaceBgm();
    }
  }

  public setBgmEnabled(enabled: boolean): void {
    this.bgmEnabled = enabled;
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setTargetAtTime(enabled ? this.bgmVolume : 0, this.ctx.currentTime, 0.25);
    }
    if (enabled && !this.bgmRunning && this.ctx) {
      this.startSpaceBgm();
    } else if (!enabled && this.bgmRunning) {
      this.stopSpaceBgm();
    }
  }

  public setBgmVolume(volume: number): void {
    this.bgmVolume = Math.max(0, Math.min(1, volume));
    if (this.bgmGain && this.ctx && this.bgmEnabled) {
      this.bgmGain.gain.setTargetAtTime(this.bgmVolume, this.ctx.currentTime, 0.08);
    }
  }

  public startSpaceBgm(): void {
    if (!this.bgmEnabled || this.bgmRunning) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;

    this.bgmRunning = true;
    this.scheduleNextSpaceChord();
  }

  public stopSpaceBgm(): void {
    this.bgmRunning = false;
    if (this.bgmTimerId !== null) {
      window.clearTimeout(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  private scheduleNextSpaceChord(): void {
    if (!this.bgmRunning || !this.bgmEnabled) return;
    const ctx = this.ctx;
    if (!ctx || !this.bgmGain) return;

    // Dreamy Space Ambient progression in C Major / A Minor (harmonizes with Đô-Rê-Mi star notes)
    const chords = [
      [65.41, 130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
      [55.0, 110.0, 164.81, 246.94, 261.63, 329.63],  // Am9
      [87.31, 130.81, 220.0, 261.63, 329.63],         // Fmaj7
      [98.0, 146.83, 196.0, 246.94, 329.63],          // G6
    ];

    const chord = chords[this.bgmChordIndex % chords.length];
    this.bgmChordIndex++;

    const chordDuration = 7.5; // seconds per slow cosmic swell
    const overlap = 2.6;
    const totalDuration = chordDuration + overlap;
    const now = ctx.currentTime + 0.05;

    this.triggerSpacePadChord(ctx, chord, now, totalDuration);

    this.bgmTimerId = window.setTimeout(() => {
      this.scheduleNextSpaceChord();
    }, chordDuration * 1000);
  }

  private triggerSpacePadChord(
    ctx: AudioContext,
    freqs: number[],
    startTime: number,
    duration: number
  ): void {
    if (!this.bgmGain || !this.reverbNode) return;

    const chordGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, startTime);
    filter.frequency.linearRampToValueAtTime(720, startTime + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(300, startTime + duration);
    filter.Q.value = 0.8;

    chordGain.gain.setValueAtTime(0.0001, startTime);
    chordGain.gain.linearRampToValueAtTime(0.16, startTime + 2.4);
    chordGain.gain.setValueAtTime(0.16, startTime + duration - 3.0);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    filter.connect(chordGain);
    chordGain.connect(this.bgmGain);

    freqs.forEach((freq, idx) => {
      const isBass = idx === 0;
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = isBass ? 0.34 : 0.16;

      // Two gently detuned oscillators for wide analog cosmic warmth
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      oscA.type = isBass ? 'sine' : 'triangle';
      oscB.type = 'sine';

      oscA.frequency.setValueAtTime(freq, startTime);
      oscB.frequency.setValueAtTime(freq, startTime);
      oscA.detune.setValueAtTime(-5.5, startTime);
      oscB.detune.setValueAtTime(5.5, startTime);

      oscA.connect(voiceGain);
      oscB.connect(voiceGain);
      voiceGain.connect(filter);

      oscA.start(startTime);
      oscB.start(startTime);
      oscA.stop(startTime + duration + 0.1);
      oscB.stop(startTime + duration + 0.1);
    });

    // Subtle high cosmic bell shimmer once per chord
    const shimmerFreq = freqs[freqs.length - 1] * 2;
    const shimmerOsc = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmerOsc.type = 'sine';
    shimmerOsc.frequency.setValueAtTime(shimmerFreq, startTime + 1.8);
    shimmerGain.gain.setValueAtTime(0.0001, startTime + 1.8);
    shimmerGain.gain.linearRampToValueAtTime(0.032, startTime + 3.1);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration - 0.5);
    shimmerOsc.connect(shimmerGain);
    shimmerGain.connect(this.bgmGain);
    shimmerOsc.start(startTime + 1.8);
    shimmerOsc.stop(startTime + duration);
  }

  public playNoteForLitCount(
    litCount: number,
    instrument: InstrumentType,
    scale: ScaleType,
    delaySeconds = 0
  ): NoteInfo {
    const note = getNoteForLitCount(litCount, scale);
    if (this.muted) return note;

    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain || !this.reverbNode) return note;

    const now = ctx.currentTime + delaySeconds;
    this.triggerPluck(ctx, note.freq, instrument, now, 0.36);
    return note;
  }

  public playEdgeShimmer(litCount: number, scale: ScaleType): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain || !this.reverbNode) return;

    const note = getNoteForLitCount(Math.max(1, litCount), scale);
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(note.freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);

    osc.connect(gain);
    gain.connect(this.dryGain);
    gain.connect(this.reverbNode);

    osc.start(now);
    osc.stop(now + 0.48);
  }

  public playUndoTone(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.dryGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(this.dryGain);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playLevelCompleteChord(instrument: InstrumentType): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Uplifting C major 9 celestial arpeggio
    const freqs = [261.63, 329.63, 392.0, 523.25, 587.33, 659.25, 783.99, 1046.5];
    const base = ctx.currentTime + 0.05;
    freqs.forEach((f, idx) => {
      this.triggerPluck(ctx, f, instrument, base + idx * 0.075, idx === freqs.length - 1 ? 0.32 : 0.24);
    });
  }

  private triggerPluck(
    ctx: AudioContext,
    freq: number,
    instrument: InstrumentType,
    startTime: number,
    peakGain: number
  ): void {
    if (!this.dryGain || !this.reverbNode) return;

    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    if (instrument === 'tranh') {
      // Plucked zither (Đàn Tranh): crisp attack, metallic/silk upper harmonics, gentle pitch settle
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const osc3 = ctx.createOscillator();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq * 1.008, startTime);
      osc1.frequency.exponentialRampToValueAtTime(freq, startTime + 0.07);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      osc3.type = 'sawtooth';
      osc3.frequency.setValueAtTime(freq * 3, startTime);

      const g2 = ctx.createGain();
      g2.gain.value = 0.34;
      const g3 = ctx.createGain();
      g3.gain.value = 0.12;

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(7200, freq * 8), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(900, freq * 2.2), startTime + 0.9);
      filter.Q.value = 1.4;

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
      noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.38, startTime + 0.18);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + 2.1);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      osc3.connect(g3);
      g3.connect(filter);

      filter.connect(noteGain);
      noteGain.connect(this.dryGain);
      noteGain.connect(this.reverbNode);

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);
      osc1.stop(startTime + 2.15);
      osc2.stop(startTime + 2.15);
      osc3.stop(startTime + 2.15);
    } else if (instrument === 'harp') {
      // Warm concert harp: smooth sine/triangle blend with round decay
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.28, startTime);
      g2.gain.exponentialRampToValueAtTime(0.04, startTime + 0.65);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(5400, freq * 6), startTime);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.8, startTime + 1.1);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(peakGain * 1.05, startTime + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + 2.4);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);

      filter.connect(noteGain);
      noteGain.connect(this.dryGain);
      noteGain.connect(this.reverbNode);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + 2.45);
      osc2.stop(startTime + 2.45);
    } else {
      // Celesta / Bell piano: crystalline 1x + 4x partials
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 4, startTime);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.16, startTime);
      g2.gain.exponentialRampToValueAtTime(0.002, startTime + 0.35);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(peakGain * 0.92, startTime + 0.006);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + 1.8);

      osc1.connect(noteGain);
      osc2.connect(g2);
      g2.connect(noteGain);

      noteGain.connect(this.dryGain);
      noteGain.connect(this.reverbNode);

      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + 1.85);
      osc2.stop(startTime + 1.85);
    }
  }
}

export const harpSynth = new HarpSynthEngine();
