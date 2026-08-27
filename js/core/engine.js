/* ============================================================
   מנוע — לולאת משחק, התאמת קנבס, ניהול סצנות, מעברים, השהיה
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.W = 960;
  G.H = 540;

  const E = G.Engine = {
    canvas: null, ctx: null,
    scale: 1, dpr: 1,
    time: 0,
    dt: 0,
    running: false,
    scene: null,
    sceneName: '',
    _next: null,
    _fade: 0,           /* 0 = שקוף, 1 = מסך מלא */
    _fadeDir: 0,        /* -1 נכנס, 1 יוצא */
    _fadeColor: '#000',
    shakeAmt: 0,
    shakeT: 0,
    hitStop: 0,
    paused: false,
    pauseSel: 0,
    _pauseItems: [],
    flashAmt: 0,
    flashColor: '#fff',

    init() {
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d', { alpha: false });
      this.particles = new G.Particles();
      G.Input.init();
      G.Save.load();
      G.Speech.init();
      this.resize();
      addEventListener('resize', () => this.resize());
      addEventListener('orientationchange', () => setTimeout(() => this.resize(), 200));
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && this.scene && this.scene.canPause && !this.paused) this.setPaused(true);
      });
      this.running = true;
      this._last = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    },

    resize() {
      const maxW = window.innerWidth;
      const maxH = window.innerHeight;
      const ratio = G.W / G.H;
      let w = maxW, h = w / ratio;
      if (h > maxH) { h = maxH; w = h * ratio; }
      w = Math.floor(w); h = Math.floor(h);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
      this.scale = this.canvas.width / G.W;
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      /* רמז לסיבוב מסך בטלפון במצב לאורך */
      const hint = document.getElementById('rotate-hint');
      if (hint) {
        const narrow = G.Input.usedTouch && maxH > maxW * 1.15 && maxW < 820;
        hint.classList.toggle('hidden', !narrow);
      }
    },

    /* --------- ניהול סצנות --------- */
    add(name, scene) { (this.scenes = this.scenes || {})[name] = scene; },

    go(name, params, opt) {
      opt = opt || {};
      this._next = { name, params };
      this._fadeDir = 1;
      this._fadeColor = opt.color || '#000';
      this._fadeSpeed = opt.speed || 2.6;
      if (opt.instant) { this._fade = 1; this._applyNext(); }
    },

    _applyNext() {
      const n = this._next; this._next = null;
      if (!n) return;
      const sc = this.scenes[n.name];
      if (!sc) { console.warn('אין סצנה בשם', n.name); return; }
      if (this.scene && this.scene.exit) this.scene.exit();
      G.Speech.cancel();
      this.particles.clear();
      this.shakeAmt = 0; this.hitStop = 0; this.paused = false;
      this.scene = sc;
      this.sceneName = n.name;
      if (sc.enter) sc.enter(n.params || {});
      G.Input.showTouch(!!sc.needsTouch);
      const pb = document.getElementById('btn-pause');
      if (pb) pb.classList.toggle('show', !!sc.canPause && G.Input.usedTouch);
      this._fadeDir = -1;
    },

    /* --------- אפקטים גלובליים --------- */
    shake(amount, dur) {
      this.shakeAmt = Math.max(this.shakeAmt, amount);
      this.shakeT = Math.max(this.shakeT || 0, dur || 0.3);
    },
    flash(color, amount) { this.flashColor = color || '#fff'; this.flashAmt = amount == null ? 0.7 : amount; },
    freeze(t) { this.hitStop = Math.max(this.hitStop, t); },

    /* --------- השהיה --------- */
    setPaused(p) {
      if (this.paused === p) return;
      this.paused = p;
      this.pauseSel = 0;
      if (p) { G.Audio.sfx('back'); if (G.Audio.musicGain) G.Audio.musicGain.gain.value = 0.14; G.Audio.muffle(true); }
      else { G.Audio.sfx('select'); if (G.Audio.musicGain) G.Audio.musicGain.gain.value = 0.30; G.Audio.muffle(false); }
    },

    _pauseMenu() {
      const items = [{ label: 'המשך משחק', act: () => this.setPaused(false) }];
      if (this.scene && this.scene.restart) {
        items.push({ label: 'התחל שלב מחדש', act: () => { this.setPaused(false); this.scene.restart(); } });
      }
      items.push({
        label: G.Audio.muted ? 'הפעל צלילים 🔇' : 'כבה צלילים 🔊',
        act: () => { G.Audio.toggleMute(); G.Audio.sfx('select'); }
      });
      if (G.Speech.supported) {
        items.push({ label: G.Speech.label(), act: () => { G.Speech.toggle(); G.Audio.sfx('select'); } });
      }
      items.push({ label: 'חזרה למפת הפרקים', act: () => { this.setPaused(false); this.go('chapters'); } });
      return items;
    },

    /* --------- לולאה ראשית --------- */
    loop(now) {
      if (!this.running) return;
      requestAnimationFrame((t) => this.loop(t));

      let dt = (now - this._last) / 1000;
      this._last = now;
      if (dt > 0.05) dt = 0.05;      /* הגנה מקפיצות אחרי טאב ברקע */
      this.dt = dt;
      this.time += dt;

      const ctx = this.ctx;

      /* --- מעבר בין סצנות --- */
      if (this._fadeDir === 1) {
        this._fade = Math.min(1, this._fade + dt * (this._fadeSpeed || 2.6));
        if (this._fade >= 1) this._applyNext();
      } else if (this._fadeDir === -1) {
        this._fade = Math.max(0, this._fade - dt * 3.0);
        if (this._fade <= 0) this._fadeDir = 0;
      }

      /* --- השהיה --- */
      if (this.scene && this.scene.canPause && G.Input.pressed('pause') && this._fadeDir === 0) {
        this.setPaused(!this.paused);
      }
      if (G.Input.pressed('mute')) {
        const m = G.Audio.toggleMute();
        this.toast = { text: m ? 'הצלילים כבויים' : 'הצלילים דולקים', t: 1.4 };
      }
      if (G.Input.pressed('read') && G.Speech.supported) {
        const r = G.Speech.toggle();
        this.toast = { text: r ? 'הקראה דלוקה' : 'הקראה כבויה', t: 1.4 };
      }

      let simDt = dt;
      if (this.hitStop > 0) { this.hitStop -= dt; simDt = 0; }
      if (this.paused) simDt = 0;
      if (this.paused) G.Speech.cancel();

      /* --- עדכון --- */
      if (this.scene && this.scene.update) this.scene.update(simDt, this);
      this.particles.update(simDt);
      if (this.toast) { this.toast.t -= dt; if (this.toast.t <= 0) this.toast = null; }

      if (this.shakeT > 0) {
        this.shakeT -= dt;
        if (this.shakeT <= 0) this.shakeAmt = 0;
      }
      this.shakeAmt *= Math.pow(0.86, dt * 60);
      this.flashAmt = Math.max(0, this.flashAmt - dt * 2.6);

      /* --- ציור --- */
      ctx.save();
      ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
      ctx.fillStyle = '#0b1030';
      ctx.fillRect(0, 0, G.W, G.H);

      const sx = this.shakeAmt > 0.2 ? U.rand(-this.shakeAmt, this.shakeAmt) : 0;
      const sy = this.shakeAmt > 0.2 ? U.rand(-this.shakeAmt, this.shakeAmt) : 0;
      ctx.save();
      ctx.translate(sx, sy);
      if (this.scene && this.scene.draw) this.scene.draw(ctx, this);
      ctx.restore();

      /* הבזק לבן */
      if (this.flashAmt > 0.01) {
        ctx.globalAlpha = Math.min(1, this.flashAmt);
        ctx.fillStyle = this.flashColor;
        ctx.fillRect(0, 0, G.W, G.H);
        ctx.globalAlpha = 1;
      }

      /* תפריט השהיה */
      if (this.paused) this._drawPause(ctx, dt);

      /* הודעה קטנה */
      if (this.toast) {
        const a = Math.min(1, this.toast.t * 2.5);
        ctx.globalAlpha = a;
        G.UI.pill(ctx, G.W / 2, 46, this.toast.text, '#101a3d');
        ctx.globalAlpha = 1;
      }

      /* מעבר */
      if (this._fade > 0.001) {
        ctx.globalAlpha = this._fade;
        ctx.fillStyle = this._fadeColor;
        ctx.fillRect(0, 0, G.W, G.H);
        ctx.globalAlpha = 1;
      }
      ctx.restore();

      G.Input.endFrame();
    },

    _drawPause(ctx, dt) {
      const items = this._pauseItems = this._pauseMenu();
      if (G.Input.pressed('down')) { this.pauseSel = (this.pauseSel + 1) % items.length; G.Audio.sfx('move'); }
      if (G.Input.pressed('up')) { this.pauseSel = (this.pauseSel + items.length - 1) % items.length; G.Audio.sfx('move'); }

      ctx.fillStyle = 'rgba(6,10,30,.78)';
      ctx.fillRect(0, 0, G.W, G.H);

      G.UI.panel(ctx, G.W / 2 - 210, 96, 420, 348, '#16215a');
      U.text(ctx, 'הפסקה', G.W / 2, 146, { size: 42, color: '#ffd447' });

      const startY = 214;
      items.forEach((it, i) => {
        const y = startY + i * 54;
        const on = i === this.pauseSel;
        if (on) {
          G.UI.roundBox(ctx, G.W / 2 - 168, y - 22, 336, 44, 12,
            'rgba(255,212,71,.20)', '#ffd447', 2);
        }
        U.text(ctx, it.label, G.W / 2, y, { size: on ? 24 : 22, color: on ? '#fff' : '#b9c6ef' });
      });

      /* בחירה בעכבר/מגע */
      if (G.Input.tap) {
        const t = G.Input.tap;
        items.forEach((it, i) => {
          const y = startY + i * 54;
          if (Math.abs(t.y - y) < 24 && Math.abs(t.x - G.W / 2) < 180) { this.pauseSel = i; it.act(); }
        });
      } else if (G.Input.pressed('confirm') || G.Input.pressed('jump')) {
        items[this.pauseSel].act();
      }
    }
  };
})(window.G);
