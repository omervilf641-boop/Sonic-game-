/* ============================================================
   הקראה בקול — כדי שגם ילד שעדיין לא קורא יבין את הסיפור
   משתמש ב-Web Speech של הדפדפן. אין קבצים, אין שרת.
   ============================================================ */
(function (G) {
  'use strict';

  const KEY = 'sonic_read_aloud';

  /* גובה קול ומהירות לכל דמות — כדי שילד יזהה מי מדבר גם בלי לקרוא */
  const VOICE = {
    eggman:   { pitch: 0.72, rate: 0.90 },
    shadow:   { pitch: 0.80, rate: 0.90 },
    dread:    { pitch: 0.82, rate: 0.88 },
    knuckles: { pitch: 0.86, rate: 0.94 },
    sonic:    { pitch: 1.06, rate: 0.98 },
    silver:   { pitch: 1.10, rate: 0.94 },
    nine:     { pitch: 1.16, rate: 1.00 },
    thorn:    { pitch: 1.22, rate: 0.96 },
    tails:    { pitch: 1.28, rate: 1.02 },
    amy:      { pitch: 1.30, rate: 1.00 },
    cream:    { pitch: 1.40, rate: 1.00 }
  };

  const S = G.Speech = {
    /* קול הדמות לפי המזהה שלה */
    voiceFor(who) { return VOICE[who] || { pitch: 1.06, rate: 0.96 }; },

    supported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    enabled: true,
    voice: null,
    hasHebrew: false,
    ready: false,
    _last: null,

    init() {
      try {
        const v = localStorage.getItem(KEY);
        if (v !== null) this.enabled = v === '1';
      } catch (e) {}
      if (!this.supported) { this.enabled = false; return; }
      this._pick();
      /* רשימת הקולות נטענת אסינכרונית ברוב הדפדפנים */
      try {
        window.speechSynthesis.addEventListener('voiceschanged', () => this._pick());
      } catch (e) {
        window.speechSynthesis.onvoiceschanged = () => this._pick();
      }
      /* דפדפנים מסוימים מאחרים — ננסה שוב אחרי רגע */
      setTimeout(() => this._pick(), 700);
      setTimeout(() => this._pick(), 2200);
      addEventListener('pagehide', () => this.cancel());
    },

    _pick() {
      if (!this.supported) return;
      let list = [];
      try { list = window.speechSynthesis.getVoices() || []; } catch (e) { return; }
      if (!list.length) return;
      this.ready = true;
      const he = list.filter(v => /^he/i.test(v.lang || '') || /iw/i.test(v.lang || ''));
      if (he.length) {
        /* מעדיפים קול מקומי — מהיר יותר ועובד גם בלי רשת */
        this.voice = he.find(v => v.localService) || he[0];
        this.hasHebrew = true;
      } else {
        this.voice = null;
        this.hasHebrew = false;
      }
    },

    canSpeak() { return this.supported && this.enabled; },

    /* מקריא טקסט. מבטל אוטומטית את מה שנאמר קודם. */
    say(text, opt) {
      if (!this.canSpeak() || !text) return;
      const clean = String(text).replace(/\s+/g, ' ').trim();
      if (!clean) return;
      opt = opt || {};
      this.cancel();
      try {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = 'he-IL';
        if (this.voice) u.voice = this.voice;
        u.rate = opt.rate == null ? 0.94 : opt.rate;
        u.pitch = opt.pitch == null ? 1.05 : opt.pitch;
        u.volume = G.Audio && G.Audio.muted ? 0 : 1;
        this._last = u;
        window.speechSynthesis.speak(u);
      } catch (e) { /* אם משהו נכשל — פשוט ממשיכים בשקט */ }
    },

    cancel() {
      if (!this.supported) return;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      this._last = null;
    },

    toggle() {
      if (!this.supported) return false;
      this.enabled = !this.enabled;
      if (!this.enabled) this.cancel();
      try { localStorage.setItem(KEY, this.enabled ? '1' : '0'); } catch (e) {}
      return this.enabled;
    },

    /* תווית לתפריטים */
    label() {
      if (!this.supported) return 'הקראה: לא נתמכת';
      if (this.enabled && this.ready && !this.hasHebrew) return 'הקראה: אין קול עברי';
      return this.enabled ? 'הקראה: דלוקה 🔊' : 'הקראה: כבויה 🔇';
    },

    /* הערה קטנה למקרה שאין קול עברי במכשיר */
    note() {
      if (!this.supported || !this.enabled) return '';
      if (this.ready && !this.hasHebrew) return 'אין קול עברי במכשיר';
      return '';
    },

    /* כפתור רמקול לציור על הקנבס. מחזיר את אזור הלחיצה. */
    drawButton(ctx, x, y, r) {
      const U = G.U;
      const on = this.canSpeak();
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
      ctx.fillStyle = on ? 'rgba(30,120,90,.72)' : 'rgba(14,18,44,.72)';
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = on ? '#8effc0' : 'rgba(255,255,255,.35)';
      ctx.stroke();
      /* רמקול */
      ctx.fillStyle = on ? '#eafff4' : '#9aa4c4';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.34, y - r * 0.20);
      ctx.lineTo(x - r * 0.10, y - r * 0.20);
      ctx.lineTo(x + r * 0.16, y - r * 0.46);
      ctx.lineTo(x + r * 0.16, y + r * 0.46);
      ctx.lineTo(x - r * 0.10, y + r * 0.20);
      ctx.lineTo(x - r * 0.34, y + r * 0.20);
      ctx.closePath(); ctx.fill();
      ctx.lineCap = 'round';
      ctx.lineWidth = 2;
      ctx.strokeStyle = on ? '#eafff4' : '#9aa4c4';
      if (on) {
        ctx.beginPath(); ctx.arc(x + r * 0.22, y, r * 0.30, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + r * 0.22, y, r * 0.52, -0.9, 0.9); ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(x + r * 0.30, y - r * 0.26); ctx.lineTo(x + r * 0.62, y + r * 0.26);
        ctx.moveTo(x + r * 0.62, y - r * 0.26); ctx.lineTo(x + r * 0.30, y + r * 0.26);
        ctx.stroke();
      }
      ctx.restore();
      return { x: x - r - 6, y: y - r - 6, w: (r + 6) * 2, h: (r + 6) * 2 };
    }
  };
})(window.G);
