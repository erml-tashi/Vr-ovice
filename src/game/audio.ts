export interface MusicSectionSpec {
  id: 'A' | 'B' | 'C' | 'A2' | 'D';
  filterHz: number;
  hasKick: boolean;
  hatScale: number;
  arpeggiate: boolean;
  octaveShiftOnAltPass: number;
  chords: ReadonlyArray<ReadonlyArray<number>>;
  melody: ReadonlyArray<number | null>; // 32 eighth-note slots (4 bars * 8)
  counter: ReadonlyArray<number | null>; // 32 eighth-note slots
  bassWalk: ReadonlyArray<number>; // 4 bars offset in semitones for beat 3
}

/** 5-section evolving cozy festive soundtrack (20 bars per full pass before subtle voicing variation). */
export const MUSIC_SECTIONS: ReadonlyArray<MusicSectionSpec> = [
  {
    id: 'A',
    filterHz: 1480,
    hasKick: true,
    hatScale: 1.0,
    arpeggiate: false,
    octaveShiftOnAltPass: 0,
    chords: [
      [53, 60, 64, 69], // Fmaj7
      [50, 57, 60, 65], // Dm7
      [55, 58, 62, 65], // Gm7
      [48, 55, 58, 62], // C9
    ],
    melody: [
      72, null, 76, null, 77, null, 76, null,
      74, null, 72, null, 69, null, null, null,
      70, null, 74, null, 77, null, 74, null,
      72, null, 69, null, 67, null, null, null,
    ],
    counter: [
      null, null, null, null, 69, null, null, null,
      null, null, null, null, 65, null, null, null,
      null, null, null, null, 70, null, null, null,
      null, null, null, null, 64, null, 67, null,
    ],
    bassWalk: [7, -2, 5, 7],
  },
  {
    id: 'B',
    filterHz: 1620,
    hasKick: true,
    hatScale: 0.85,
    arpeggiate: false,
    octaveShiftOnAltPass: 0,
    chords: [
      [46, 53, 57, 62], // Bbmaj7
      [45, 52, 55, 60], // Am7
      [50, 57, 60, 65], // Dm7
      [48, 53, 55, 58], // C7sus4
    ],
    melody: [
      74, null, 77, null, 81, null, 79, null,
      76, null, 72, null, 74, null, null, null,
      77, null, 76, null, 74, null, 72, null,
      70, null, 72, null, 74, null, 72, null,
    ],
    counter: [
      65, null, null, null, 69, null, null, null,
      64, null, null, null, 67, null, null, null,
      65, null, null, null, 69, null, null, null,
      62, null, null, null, 65, null, null, null,
    ],
    bassWalk: [7, 3, 7, 5],
  },
  {
    id: 'C',
    filterHz: 1840,
    hasKick: true,
    hatScale: 1.15,
    arpeggiate: true,
    octaveShiftOnAltPass: 12,
    chords: [
      [50, 57, 60, 64], // Dm9
      [55, 59, 62, 65], // G7
      [48, 55, 59, 64], // Cmaj7
      [48, 55, 58, 64], // C7
    ],
    melody: [
      81, null, 79, null, 76, null, 74, null,
      79, null, 77, null, 74, null, 71, null,
      76, null, 79, null, 84, null, 81, null,
      79, null, 76, null, 72, null, null, null,
    ],
    counter: [
      null, null, 69, null, null, null, 64, null,
      null, null, 71, null, null, null, 67, null,
      null, null, 72, null, null, null, 76, null,
      null, null, 70, null, null, null, 67, null,
    ],
    bassWalk: [5, 7, 7, -2],
  },
  {
    id: 'A2',
    filterHz: 1580,
    hasKick: true,
    hatScale: 1.05,
    arpeggiate: false,
    octaveShiftOnAltPass: 0,
    chords: [
      [53, 60, 64, 67], // Fmaj9
      [45, 52, 55, 60], // Am7
      [46, 53, 57, 62], // Bbmaj7
      [48, 55, 58, 62], // C9
    ],
    melody: [
      72, null, 76, 77, 79, null, 77, null,
      76, null, 72, null, 69, null, 72, null,
      74, null, 77, null, 81, null, 77, null,
      76, null, 72, null, 70, null, 69, null,
    ],
    counter: [
      69, null, null, null, 72, null, null, null,
      67, null, null, null, 64, null, null, null,
      65, null, null, null, 70, null, null, null,
      67, null, null, null, 64, null, null, null,
    ],
    bassWalk: [7, 3, 7, 5],
  },
  {
    id: 'D',
    filterHz: 1220,
    hasKick: false,
    hatScale: 0.4,
    arpeggiate: true,
    octaveShiftOnAltPass: 12,
    chords: [
      [50, 57, 60, 65], // Dm7
      [55, 58, 62, 65], // Gm7
      [48, 55, 58, 62], // C9
      [53, 60, 64, 69], // Fmaj7
    ],
    melody: [
      69, null, null, null, 72, null, null, null,
      74, null, 70, null, 67, null, null, null,
      72, null, null, null, 70, null, 67, null,
      69, null, null, null, 72, null, 76, null,
    ],
    counter: [
      null, null, 65, null, null, null, null, null,
      null, null, 62, null, null, null, null, null,
      null, null, 64, null, null, null, null, null,
      null, null, 65, null, null, null, null, null,
    ],
    bassWalk: [0, 7, 5, 7],
  },
];

export interface MusicBarPlan {
  section: MusicSectionSpec;
  barInSection: number;
  passIndex: number;
  chord: ReadonlyArray<number>;
  bassWalkOffset: number;
}

/** Pure selector returning the evolving musical section, chord voicing, and pass variation for a given bar index. */
export function getMusicBarPlan(globalBarIndex: number): MusicBarPlan {
  const safeBar = Math.max(0, Math.floor(globalBarIndex));
  const barsPerPass = MUSIC_SECTIONS.length * 4;
  const passIndex = Math.floor(safeBar / barsPerPass);
  const barInPass = safeBar % barsPerPass;
  const sectionIdx = Math.floor(barInPass / 4);
  const barInSection = barInPass % 4;
  const section = MUSIC_SECTIONS[sectionIdx];
  return {
    section,
    barInSection,
    passIndex,
    chord: section.chords[barInSection],
    bassWalkOffset: section.bassWalk[barInSection],
  };
}

/** Procedural Web Audio synthesizer for snow footsteps, festive chimes, victory carol, and cozy Christmas lo-fi music. */
export class WinterAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private vinylBuffer: AudioBuffer | null = null;
  private musicBus: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private vinylSrc: AudioBufferSourceNode | null = null;
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private musicPaused = false;
  private stepIdx = 0;
  private muted = false;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    this.syncMusicGain();
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    this.syncMusicGain();
    return this.muted;
  }

  public setMusicPaused(paused: boolean): void {
    this.musicPaused = paused;
    this.syncMusicGain();
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.buildNoiseBuffer();
        this.buildMusicBus();
      } catch {
        this.ctx = null;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().then(() => {
        if (!this.musicPlaying) this.startChristmasLofi();
        this.syncMusicGain();
      }).catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running' && !this.musicPlaying) {
      this.startChristmasLofi();
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * 0.2);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buf;

    // Gentle warm vinyl crackle loop (2.4 s)
    const vLen = Math.floor(this.ctx.sampleRate * 2.4);
    const vBuf = this.ctx.createBuffer(1, vLen, this.ctx.sampleRate);
    const vData = vBuf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < vLen; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.88 + white * 0.12;
      const crackle = Math.random() > 0.9985 ? (Math.random() * 2 - 1) * 0.45 : 0;
      vData[i] = last * 0.08 + crackle;
    }
    this.vinylBuffer = vBuf;
  }

  private buildMusicBus(): void {
    if (!this.ctx) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1480;
    filter.Q.value = 0.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.0001;

    filter.connect(gain);
    gain.connect(this.ctx.destination);
    this.musicFilter = filter;
    this.musicBus = gain;
  }

  private syncMusicGain(): void {
    if (!this.ctx || !this.musicBus) return;
    const target = this.muted ? 0.0001 : this.musicPaused ? 0.07 : 0.22;
    const now = this.ctx.currentTime;
    try {
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setTargetAtTime(target, now, 0.18);
    } catch {
      this.musicBus.gain.value = target;
    }
  }

  /** Evolving cozy Christmas lo-fi soundtrack (~72 BPM, 5 alternating sections A -> B -> C -> A' -> D). */
  public startChristmasLofi(): void {
    if (typeof window === 'undefined' || !this.ctx || !this.musicBus || !this.musicFilter) return;
    if (this.musicPlaying) return;
    this.musicPlaying = true;
    this.syncMusicGain();

    // Subtle looping vinyl warmth texture
    if (this.vinylBuffer && !this.vinylSrc) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.vinylBuffer;
      src.loop = true;
      const vGain = this.ctx.createGain();
      vGain.gain.value = 0.14;
      src.connect(vGain);
      vGain.connect(this.musicBus);
      src.start();
      this.vinylSrc = src;
    }

    const midiToFreq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
    const beatMs = 416; // 8th note at ~72 BPM

    const scheduleStep = () => {
      if (!this.ctx || !this.musicFilter || !this.musicPlaying || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const globalBar = Math.floor(this.stepIdx / 8);
      const posInBar = this.stepIdx % 8;
      const plan = getMusicBarPlan(globalBar);
      const { section, barInSection, passIndex, chord, bassWalkOffset } = plan;
      const slotInSection = barInSection * 8 + posInBar;

      // Soft swung lo-fi micro-timing on off-beats
      const swingDelay = posInBar % 2 === 1 ? 0.032 : 0;
      const t = now + swingDelay;

      // Smoothly breathe low-pass filter warmth across evolving sections
      if (posInBar === 0) {
        const targetHz = section.filterHz + (passIndex % 2 === 1 ? 140 : 0);
        try {
          this.musicFilter.frequency.setTargetAtTime(targetHz, now, 0.35);
        } catch {
          this.musicFilter.frequency.value = targetHz;
        }
      }

      // Electric-piano chord pad (sustained on A/B/A', gently arpeggiated on C/D)
      if (posInBar === 0) {
        const stagger = section.arpeggiate ? 0.18 : 0.028;
        const dur = section.arpeggiate ? 2.6 : 3.25;
        chord.forEach((m, idx) => {
          const voiced = m + (passIndex % 2 === 1 && idx === chord.length - 1 ? 12 : 0);
          this.playMusicNote(midiToFreq(voiced), dur, idx === 0 ? 0.13 : 0.08, 'triangle', t + idx * stagger, (idx - 1.5) * 4);
        });
      } else if (section.arpeggiate && posInBar === 4) {
        const top = chord[chord.length - 1] + (passIndex % 2 === 1 ? 12 : 0);
        this.playMusicNote(midiToFreq(top), 1.4, 0.055, 'sine', t, 0);
      }

      // Warm walking bass root on beat 1 and gentle fifth/passing tone on beat 3
      if (posInBar === 0) {
        this.playMusicNote(midiToFreq(chord[0] - 12), 1.25, 0.135, 'sine', t, 0);
      } else if (posInBar === 4 && section.hasKick) {
        this.playMusicNote(midiToFreq(chord[0] - 12 + bassWalkOffset), 0.95, 0.095, 'sine', t, 0);
      }

      // Lo-fi soft kick varies slightly on section B/A2 & rests during music-box section D
      if (section.hasKick) {
        const isKickBeat =
          posInBar === 0 ||
          posInBar === 5 ||
          (section.id === 'A2' && barInSection === 3 && posInBar === 6);
        if (isKickBeat) this.playSoftKick(t);
      }

      // Brushed shaker/hi-hat scaled gently per section
      if (posInBar % 2 === 1 && this.noiseBuffer && section.hatScale > 0) {
        const baseHat = posInBar === 3 || posInBar === 7 ? 0.032 : 0.018;
        this.playSoftHat(t, baseHat * section.hatScale);
      }

      // Primary twinkling Christmas celesta / bell melody
      const mel = section.melody[slotInSection];
      if (mel !== null) {
        const altShift = passIndex % 2 === 1 ? section.octaveShiftOnAltPass : 0;
        const note = mel + (altShift && mel <= 76 ? altShift : 0);
        const jitter = 0.996 + Math.random() * 0.008;
        this.playMusicNote(midiToFreq(note) * jitter, 1.05, 0.072, 'sine', t, 0);
        this.playMusicNote(midiToFreq(note + 12) * jitter, 0.58, 0.02, 'sine', t, 0);
      }

      // Subtle warm counter-melody harmony chime
      const cnt = section.counter[slotInSection];
      if (cnt !== null) {
        this.playMusicNote(midiToFreq(cnt), 1.35, 0.036, 'triangle', t + 0.012, 3);
      }

      this.stepIdx++;
    };

    scheduleStep();
    this.musicTimer = window.setInterval(scheduleStep, beatMs);
  }

  private playMusicNote(
    freq: number,
    duration: number,
    peak: number,
    type: OscillatorType,
    startTime: number,
    detuneCents: number,
  ): void {
    if (!this.ctx || !this.musicFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detuneCents !== 0) osc.detune.setValueAtTime(detuneCents, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peak, startTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.musicFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private playSoftKick(startTime: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.16, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.19);
    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(startTime);
    osc.stop(startTime + 0.22);
  }

  private playSoftHat(startTime: number, peak: number): void {
    if (!this.ctx || !this.noiseBuffer || !this.musicBus) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(4200, startTime);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peak, startTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.055);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start(startTime);
    src.stop(startTime + 0.07);
  }

  private playTone(
    freq: number,
    duration: number,
    gainPeak: number,
    type: OscillatorType = 'sine',
    delay = 0,
  ): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playFootstep(sprint = false): void {
    if (this.muted || !this.ctx || !this.noiseBuffer || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const jitter = 0.92 + Math.random() * 0.16;
    filter.frequency.setValueAtTime((sprint ? 1600 : 1250) * jitter, now);
    filter.Q.setValueAtTime(1.4, now);
    const gain = this.ctx.createGain();
    const peak = sprint ? 0.055 : 0.036;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.12);
  }

  public playJump(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.07, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCookiePickup(): void {
    const pitch = 0.98 + Math.random() * 0.05;
    this.playTone(880 * pitch, 0.24, 0.09, 'triangle', 0);
    this.playTone(1174.66 * pitch, 0.34, 0.095, 'sine', 0.06);
  }

  public playGiftPickup(): void {
    const pitch = 0.96 + Math.random() * 0.08;
    this.playTone(784 * pitch, 0.45, 0.11, 'sine', 0);
    this.playTone(987.8 * pitch, 0.48, 0.1, 'sine', 0.075);
    this.playTone(1318.5 * pitch, 0.65, 0.12, 'triangle', 0.15);
  }

  public playLanternLight(): void {
    const pitch = 0.95 + Math.random() * 0.1;
    this.playTone(523.25 * pitch, 0.7, 0.1, 'triangle', 0);
    this.playTone(659.25 * pitch, 0.75, 0.09, 'sine', 0.06);
    this.playTone(1046.5 * pitch, 0.95, 0.08, 'sine', 0.12);
  }

  public playVictoryFanfare(): void {
    const notes: [number, number, number][] = [
      [523.25, 0, 0.45],
      [659.25, 0.14, 0.45],
      [783.99, 0.28, 0.55],
      [1046.5, 0.44, 0.95],
      [987.77, 0.66, 0.55],
      [783.99, 0.84, 0.55],
      [1046.5, 1.04, 1.3],
      [1318.5, 1.04, 1.3],
    ];
    for (const [f, d, dur] of notes) {
      this.playTone(f, dur, 0.09, 'triangle', d);
      this.playTone(f * 2, dur * 0.7, 0.035, 'sine', d);
    }
  }

  /** Suspends/resumes AudioContext when the tab is hidden to save CPU & battery. */
  public setSuspended(suspended: boolean): void {
    if (!this.ctx) return;
    if (suspended) {
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (!this.muted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public dispose(): void {
    this.musicPlaying = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.vinylSrc) {
      try {
        this.vinylSrc.stop();
      } catch {
        // already stopped
      }
      this.vinylSrc = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
