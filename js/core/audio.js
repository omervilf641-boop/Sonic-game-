/* ============================================================
   סאונד — כל הצלילים והמוזיקה נוצרים בקוד (בלי קבצים חיצוניים)
   ============================================================ */
(function (G) {
  'use strict';

  const NOTE = { C:0, 'C#':1, D:2, 'D#':3, E:4, F:5, 'F#':6, G:7, 'G#':8, A:9, 'A#':10, B:11 };
  function freq(name) {
    if (name === '-' || name == null) return 0;
    const m = /^([A-G]#?)(\d)$/.exec(name);
    if (!m) return 0;
    const semi = NOTE[m[1]] + (parseInt(m[2], 10) + 1) * 12;
    return 440 * Math.pow(2, (semi - 69) / 12);
  }

  const A = G.Audio = {
    ctx: null,
    master: null,
    musicGain: null,
    sfxGain: null,
    ready: false,
    muted: false,
    _track: null,
    _step: 0,
    _nextTime: 0,
    _timer: null,

    unlock() {
      if (this.ready) {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 0.85;
        this.master.connect(this.ctx.destination);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.30;
        this.musicFilter = this.ctx.createBiquadFilter();
        this.musicFilter.type = 'lowpass';
        this.musicFilter.frequency.value = 16000;
        this.musicGain.connect(this.musicFilter);
        this.musicFilter.connect(this.master);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 0.55;
        this.sfxGain.connect(this.master);

        /* השהיה קלה על הצלילים — נותן עומק */
        this.verb = this.ctx.createConvolver();
        this.verb.buffer = makeImpulse(this.ctx, 0.9, 2.6);
        const vg = this.ctx.createGain(); vg.gain.value = 0.16;
        this.verb.connect(vg); vg.connect(this.master);

        this.ready = true;
        if (this._pendingTrack) { const t = this._pendingTrack; this._pendingTrack = null; this.music(t); }
      } catch (e) { /* אין סאונד — לא נורא */ }
    },

    /* מוזיקה עמומה כשהמשחק מושהה */
    muffle(on) {
      if (!this.ready || !this.musicFilter) return;
      const t = this.ctx.currentTime;
      this.musicFilter.frequency.cancelScheduledValues(t);
      this.musicFilter.frequency.setTargetAtTime(on ? 520 : 16000, t, 0.08);
    },

    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.85;
      try { localStorage.setItem('sonic_mute', m ? '1' : '0'); } catch (e) {}
    },
    toggleMute() { this.setMuted(!this.muted); return this.muted; },

    /* ---------- אפקטים ---------- */
    _osc(type, f0, f1, dur, vol, dest, delay) {
      if (!this.ready) return;
      const t0 = this.ctx.currentTime + (delay || 0);
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(Math.max(20, f0), t0);
      if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.012, dur * 0.3));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest || this.sfxGain);
      if (this.verb) g.connect(this.verb);
      o.start(t0); o.stop(t0 + dur + 0.02);
    },

    _noise(dur, vol, filterFreq, sweepTo) {
      if (!this.ready) return;
      const t0 = this.ctx.currentTime;
      const len = Math.ceil(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass';
      f.frequency.setValueAtTime(filterFreq || 1200, t0);
      if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
      f.Q.value = 1.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f); f.connect(g); g.connect(this.sfxGain);
      src.start(t0);
    },

    sfx(name, param) {
      if (!this.ready) { this.unlock(); if (!this.ready) return; }
      switch (name) {
        case 'jump':
          this._osc('square', 320, 720, 0.16, 0.22); break;
        case 'ring': {
          const hi = (param || 0) % 2 === 1;
          this._osc('sine', hi ? 1318 : 988, hi ? 1318 : 988, 0.07, 0.20);
          this._osc('sine', hi ? 1976 : 1568, hi ? 1976 : 1568, 0.16, 0.16, null, 0.05);
          break;
        }
        case 'spring':
          this._osc('sine', 400, 1500, 0.24, 0.28);
          this._osc('triangle', 200, 900, 0.24, 0.14);
          break;
        case 'boost':
          this._osc('sawtooth', 180, 1400, 0.30, 0.16);
          this._noise(0.28, 0.14, 700, 4200);
          break;
        case 'hurt':
          this._osc('square', 420, 90, 0.35, 0.24);
          this._noise(0.25, 0.16, 900, 200);
          break;
        case 'pop':
          this._noise(0.16, 0.24, 1800, 400);
          this._osc('square', 700, 180, 0.14, 0.16);
          break;
        case 'break':
          this._noise(0.4, 0.3, 2400, 300);
          this._osc('triangle', 500, 120, 0.35, 0.16);
          break;
        case 'select':
          this._osc('square', 660, 880, 0.07, 0.16); break;
        case 'move':
          this._osc('square', 480, 560, 0.05, 0.11); break;
        case 'back':
          this._osc('square', 520, 300, 0.10, 0.14); break;
        case 'step':
          this._noise(0.05, 0.07, 2600, 900); break;
        case 'blip':
          this._osc('square', 880, 880, 0.03, 0.07); break;
        case 'checkpoint':
          [0, 0.09, 0.18].forEach((d, i) => this._osc('triangle', [660, 880, 1320][i], [660, 880, 1320][i], 0.16, 0.20, null, d));
          break;
        case 'rescue':
          [0, 0.1, 0.2, 0.34].forEach((d, i) => this._osc('triangle', [523, 659, 784, 1046][i], [523, 659, 784, 1046][i], 0.26, 0.22, null, d));
          break;
        case 'goal':
          [0, 0.12, 0.24, 0.36, 0.5].forEach((d, i) =>
            this._osc('square', [784, 988, 1175, 1568, 2093][i], [784, 988, 1175, 1568, 2093][i], 0.3, 0.18, null, d));
          break;
        case 'lose':
          [0, 0.15, 0.3].forEach((d, i) => this._osc('triangle', [440, 349, 262][i], [440, 349, 262][i], 0.32, 0.20, null, d));
          break;
        case 'portal':
          this._osc('sine', 120, 1600, 0.7, 0.20);
          this._noise(0.6, 0.10, 400, 3000);
          break;
        case 'zap':
          this._osc('sawtooth', 1400, 200, 0.18, 0.16); break;
        case 'thud':
          this._osc('sine', 160, 50, 0.2, 0.28);
          this._noise(0.14, 0.14, 300, 90);
          break;
        case 'medal':
          [0, 0.1, 0.2, 0.3, 0.42].forEach((d, i) =>
            this._osc('sine', [1046, 1318, 1568, 2093, 2637][i], [1046, 1318, 1568, 2093, 2637][i], 0.34, 0.16, null, d));
          break;
      }
    },

    /* ---------- מוזיקה ---------- */
    music(name) {
      if (!this.ready) { this._pendingTrack = name; this.unlock(); if (!this.ready) return; }
      if (this._trackName === name) return;
      this.stopMusic();
      this._trackName = name;
      const t = TRACKS[name];
      if (!t) return;
      this._track = t;
      this._step = 0;
      this._nextTime = this.ctx.currentTime + 0.06;
      this._timer = setInterval(() => this._schedule(), 25);
    },

    stopMusic() {
      if (this._timer) { clearInterval(this._timer); this._timer = null; }
      this._track = null; this._trackName = null;
    },

    _schedule() {
      if (!this._track || !this.ready) return;
      const t = this._track;
      const spb = 60 / t.bpm / (t.div || 4);
      while (this._nextTime < this.ctx.currentTime + 0.18) {
        const s = this._step;
        for (const layer of t.layers) {
          const pat = layer.pat;
          const n = pat[s % pat.length];
          if (n && n !== '-') this._playNote(layer, n, this._nextTime, spb * (layer.len || 1));
        }
        if (t.drums) {
          const d = t.drums[s % t.drums.length];
          if (d === 'k') this._drumKick(this._nextTime);
          else if (d === 's') this._drumSnare(this._nextTime);
          else if (d === 'h') this._drumHat(this._nextTime);
        }
        this._step++;
        this._nextTime += spb;
      }
    },

    _playNote(layer, name, time, dur) {
      const f = freq(name);
      if (!f) return;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = layer.wave || 'square';
      o.frequency.setValueAtTime(f, time);
      if (layer.vib) {
        const lfo = this.ctx.createOscillator(); const lg = this.ctx.createGain();
        lfo.frequency.value = 6; lg.gain.value = f * 0.008;
        lfo.connect(lg); lg.connect(o.frequency); lfo.start(time); lfo.stop(time + dur);
      }
      const v = (layer.vol || 0.2);
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(v, time + 0.008);
      g.gain.setValueAtTime(v, time + dur * 0.55);
      g.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.98);
      o.connect(g); g.connect(this.musicGain);
      o.start(time); o.stop(time + dur);
    },

    _drumKick(t) {
      const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
      g.gain.setValueAtTime(0.34, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g); g.connect(this.musicGain);
      o.start(t); o.stop(t + 0.18);
    },
    _drumSnare(t) {
      const len = Math.ceil(this.ctx.sampleRate * 0.14);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
      const g = this.ctx.createGain(); g.gain.value = 0.22;
      src.connect(f); f.connect(g); g.connect(this.musicGain);
      src.start(t);
    },
    _drumHat(t) {
      const len = Math.ceil(this.ctx.sampleRate * 0.05);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = this.ctx.createBufferSource(); src.buffer = buf;
      const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6500;
      const g = this.ctx.createGain(); g.gain.value = 0.10;
      src.connect(f); f.connect(g); g.connect(this.musicGain);
      src.start(t);
    }
  };

  function makeImpulse(ctx, dur, decay) {
    const len = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  /* ---------- הלחנים ---------- */
  const TRACKS = {
    /* מסך פתיחה — עליז ומזמין */
    title: {
      bpm: 132, div: 4,
      layers: [
        { wave: 'square', vol: 0.17, len: 0.9, pat: [
          'E5','-','G5','-','A5','-','B5','-','A5','-','G5','-','E5','-','-','-',
          'D5','-','E5','-','G5','-','A5','-','G5','-','E5','-','D5','-','-','-'] },
        { wave: 'triangle', vol: 0.20, len: 1.8, pat: [
          'E3','-','-','-','E3','-','-','-','A2','-','-','-','A2','-','-','-',
          'G2','-','-','-','G2','-','-','-','D3','-','-','-','D3','-','-','-'] }
      ],
      drums: ['k','-','h','-','s','-','h','-','k','-','h','k','s','-','h','-']
    },
    /* פרק 1 — מרדף מהיר */
    chase: {
      bpm: 158, div: 4,
      layers: [
        { wave: 'square', vol: 0.15, len: 0.8, pat: [
          'A4','C5','E5','C5','A4','C5','E5','G5','F4','A4','C5','A4','F4','A4','C5','E5',
          'G4','B4','D5','B4','G4','B4','D5','F5','E4','G4','B4','G4','E4','G4','B4','D5'] },
        { wave: 'sawtooth', vol: 0.11, len: 0.5, pat: [
          'A2','-','A2','-','A2','-','A2','A2','F2','-','F2','-','F2','-','F2','F2',
          'G2','-','G2','-','G2','-','G2','G2','E2','-','E2','-','E2','-','E2','E2'] }
      ],
      drums: ['k','h','s','h','k','h','s','h','k','h','s','h','k','k','s','h']
    },
    /* פרק 2 — הרפתקה קלאסית */
    zone: {
      bpm: 142, div: 4,
      layers: [
        { wave: 'square', vol: 0.16, len: 0.85, vib: true, pat: [
          'C5','-','E5','G5','-','E5','C5','-','D5','-','F5','A5','-','F5','D5','-',
          'E5','-','G5','C6','-','G5','E5','-','D5','-','B4','G4','-','-','-','-'] },
        { wave: 'triangle', vol: 0.19, len: 1.0, pat: [
          'C3','-','G2','-','C3','-','G2','-','D3','-','A2','-','D3','-','A2','-',
          'E3','-','B2','-','E3','-','B2','-','G2','-','D3','-','G2','-','B2','-'] }
      ],
      drums: ['k','-','h','-','s','-','h','h','k','-','h','-','s','-','h','-']
    },
    /* פרק 3 — מרוץ */
    race: {
      bpm: 168, div: 4,
      layers: [
        { wave: 'sawtooth', vol: 0.13, len: 0.7, pat: [
          'D5','F5','A5','F5','D5','F5','A5','D6','C5','E5','G5','E5','C5','E5','G5','C6',
          'A4','C5','E5','C5','A4','C5','E5','A5','G4','B4','D5','B4','G4','B4','D5','G5'] },
        { wave: 'square', vol: 0.10, len: 0.45, pat: [
          'D3','-','D3','D3','-','D3','-','D3','C3','-','C3','C3','-','C3','-','C3',
          'A2','-','A2','A2','-','A2','-','A2','G2','-','G2','G2','-','G2','-','G2'] }
      ],
      drums: ['k','h','s','h','k','h','s','h','k','h','s','h','k','h','s','k']
    },
    /* פרק 4 — עולמות רגועים */
    calm: {
      bpm: 104, div: 4,
      layers: [
        { wave: 'triangle', vol: 0.20, len: 1.6, pat: [
          'G4','-','-','-','B4','-','-','-','D5','-','-','-','B4','-','-','-',
          'C5','-','-','-','E5','-','-','-','D5','-','-','-','-','-','-','-'] },
        { wave: 'sine', vol: 0.16, len: 2.2, pat: [
          'G2','-','-','-','-','-','-','-','C3','-','-','-','-','-','-','-',
          'A2','-','-','-','-','-','-','-','D3','-','-','-','-','-','-','-'] }
      ],
      drums: ['-','-','h','-','-','-','h','-','-','-','h','-','-','-','h','-']
    },
    /* קרב הבוס */
    boss: {
      bpm: 150, div: 4,
      layers: [
        { wave: 'sawtooth', vol: 0.14, len: 0.6, pat: [
          'D4','D4','F4','D4','G4','D4','F4','D4','D4','D4','F4','D4','A4','G4','F4','E4',
          'C4','C4','E4','C4','F4','C4','E4','C4','C4','C4','E4','C4','G4','F4','E4','D4'] },
        { wave: 'square', vol: 0.11, len: 0.9, pat: [
          '-','-','A4','-','-','-','A4','-','-','-','C5','-','-','-','A4','-',
          '-','-','G4','-','-','-','G4','-','-','-','A#4','-','-','-','G4','-'] }
      ],
      drums: ['k','k','s','-','k','-','s','h','k','k','s','-','k','h','s','s']
    },
    /* סיום מנצח */
    victory: {
      bpm: 120, div: 4,
      layers: [
        { wave: 'square', vol: 0.18, len: 1.0, pat: [
          'C5','-','E5','-','G5','-','C6','-','-','-','G5','-','E5','-','G5','-',
          'F5','-','A5','-','C6','-','F6','-','-','-','C6','-','A5','-','-','-'] },
        { wave: 'triangle', vol: 0.20, len: 1.4, pat: [
          'C3','-','G3','-','C3','-','G3','-','F2','-','C3','-','F2','-','C3','-',
          'A2','-','E3','-','A2','-','E3','-','G2','-','D3','-','G2','-','B2','-'] }
      ],
      drums: ['k','-','h','-','s','-','h','-','k','-','h','-','s','-','h','h']
    }
  };

  try { A.muted = localStorage.getItem('sonic_mute') === '1'; } catch (e) {}
})(window.G);
