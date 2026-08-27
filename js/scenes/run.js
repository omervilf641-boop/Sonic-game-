/* ============================================================
   פרק 1 — המרדף (ריצה אינסופית עם יעד מרחק)
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const GOAL_M = 1200;          /* יעד במטרים */
  const PX_PER_M = 10;
  const GROUND_Y = 500;

  /* בונה מקטעים */
  class ChunkCtx {
    constructor(L, x0, w, groundY) {
      this.L = L; this.x0 = x0; this.w = w; this.gy = groundY;
      this.gaps = [];
    }
    gap(x, w) { this.gaps.push({ x, w }); return this; }
    step(x, y, w) { this.L.jumpThrough(x, y, w); return this; }
    spike(x, y, w) { this.L.spike(x, y, w); return this; }
    badnik(type, x, y) { this.L.badnik(type, x, y, type === 'buzzer' ? 90 : 0); return this; }
    spring(x, y, p) { this.L.spring(x, y, p); return this; }
    boost(x, y, w, p) { this.L.boost(x, y, w, p); return this; }
    ring(x, y) { this.L.ring(x, y); return this; }
    ringLine(x, y, n, dx, dy) { this.L.ringLine(x, y, n, dx, dy); return this; }
    ringArc(x, y, n, r) { this.L.ringArc(x, y, n, r); return this; }
    finish() {
      this.gaps.sort((a, b) => a.x - b.x);
      let cur = this.x0;
      for (const g of this.gaps) {
        if (g.x > cur) this.L.ground(cur, this.gy, g.x - cur);
        cur = g.x + g.w;
      }
      if (cur < this.x0 + this.w) this.L.ground(cur, this.gy, this.x0 + this.w - cur);
    }
  }

  G.Engine_addRun = function () {
    G.Engine.add('run', {
      canPause: true,
      needsTouch: true,

      enter(params) {
        this.stepIndex = params.step;
        this.restart();
      },

      restart() {
        const L = new G.Builder('greenhill', 'המרדף');
        L.size(200000, 1100).start(140, GROUND_Y);
        L.killY = 900;
        this.L = L;
        this.built = 0;
        this.chunkIndex = 0;
        /* מקטע פתיחה בטוח */
        const c0 = new ChunkCtx(L, -200, 1200, GROUND_Y);
        c0.ringLine(500, GROUND_Y - 60, 5);
        c0.finish();
        this.built = 1000;

        this.play = new G.LevelPlay(L, { mode: 'run', hazards: true });
        this.play.player.opt.autoRun = true;
        this.play.player.opt.canRoll = false;
        this.play.player.opt.maxSpeed = 320;
        this.t = 0;
        this.speed = 320;
        this.dist = 0;
        this.finished = false;
        this.resultT = 0;
        this.taunt = null;
        this.tauntIdx = 0;
        this.eggX = 1500;
        G.Audio.music('chase');
        this.buildAhead();
        this.banner = 0;
      },

      buildAhead() {
        const px = this.play.player.x;
        while (this.built < px + 3000) {
          const level = Math.min(4, Math.floor(this.dist / 260));
          const pool = G.RUN_CHUNKS.filter(c => (c.minLevel || 0) <= level);
          const tpl = pool[(this.chunkIndex * 7 + Math.floor(Math.random() * pool.length)) % pool.length];
          const c = new ChunkCtx(this.L, this.built, tpl.w, GROUND_Y);
          tpl.build(c, this.built, GROUND_Y);
          c.finish();
          this.built += tpl.w;
          this.chunkIndex++;
        }
        /* ניקוי מאחור */
        const back = px - 1400;
        const W = this.L.world;
        W.solids = W.solids.filter(s => s.x + s.w > back);
        this.L.plates = this.L.plates.filter(s => s.x + s.w > back);
        this.L.rings = this.L.rings.filter(s => s.x > back);
        this.L.spikes = this.L.spikes.filter(s => s.x > back);
        this.L.badniks = this.L.badniks.filter(s => s.x > back);
        this.L.springs = this.L.springs.filter(s => s.x > back);
        this.L.boosts = this.L.boosts.filter(s => s.x > back);
      },

      update(dt) {
        this.t += dt;
        const p = this.play.player;

        if (!this.finished) {
          /* האצה הדרגתית */
          this.speed = Math.min(660, 320 + this.dist * 0.30);
          p.opt.maxSpeed = this.speed;
          if (p.grounded && p.vx < this.speed * 0.55) p.vx = this.speed * 0.55;
          this.dist = Math.max(this.dist, (p.x - 140) / PX_PER_M);
          this.buildAhead();

          if (this.dist >= GOAL_M) {
            this.finished = true;
            p.opt.autoRun = false;
            p.controlLock = 3;
            p.winT = 1;
            G.Audio.sfx('goal');
            G.Audio.music('victory');
            G.Save.addRings(this.play.ringsCollected);
            if (this.dist > G.Save.data.bestRun) { G.Save.data.bestRun = Math.floor(this.dist); G.Save.save(); }
          }
        } else {
          this.resultT += dt;
          if (this.resultT > 0.7 && (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap)) {
            G.Save.complete(this.stepIndex);
            G.nextStep(this.stepIndex);
            return;
          }
        }

        /* נפילה לבור — עזרה עדינה */
        if (p.y > 880) {
          const gx = this.L.world.groundAt(p.x + 220, 0);
          p.x = p.x + 200;
          p.y = (gx === Infinity ? GROUND_Y : gx) - 4;
          p.vy = -560; p.noCut = true; p.vx = this.speed * 0.5;
          const lost = Math.min(p.rings, 10);
          p.rings -= lost;
          if (lost) this.play.scatterRings(lost);
          p.invuln = 1.2;
          G.Audio.sfx('spring');
          this.play.say('אופס! ממשיכים!', 1.4, '#ffd447');
        }

        this.play.update(dt);

        /* חללית אגמן */
        const prog = U.clamp(this.dist / GOAL_M, 0, 1);
        this.eggX = U.lerp(this.eggX, p.x + 900 - prog * 620, Math.min(1, dt * 2));
        this.eggY = 190 + Math.sin(this.t * 1.4) * 16;

        /* לעג */
        const tauntStops = [0.18, 0.42, 0.68, 0.9];
        if (this.tauntIdx < tauntStops.length && prog > tauntStops[this.tauntIdx]) {
          const texts = [
            'לעולם לא תתפוס אותי!',
            'זה כל מה שיש לך?',
            'אתה... מתקרב מדי!',
            'לא! לא! לא!'
          ];
          this.taunt = { text: texts[this.tauntIdx], t: 2.6 };
          this.tauntIdx++;
        }
        if (this.taunt) { this.taunt.t -= dt; if (this.taunt.t <= 0) this.taunt = null; }
        if (this.banner < 1) this.banner += dt * 0.9;
      },

      draw(ctx) {
        this.play.draw(ctx);

        /* אגמן בורח */
        const sx = U.clamp(this.eggX - this.play.camX + G.W / 2, 560, 880);
        G.Art.eggmobile(ctx, sx, this.eggY, { t: this.t, facing: -1, angry: true, scale: 0.95 });
        if (this.taunt) {
          const bw = U.measure(ctx, this.taunt.text, 17, 700) + 34;
          const bx = U.clamp(sx, bw / 2 + 10, G.W - bw / 2 - 10);
          G.UI.pill(ctx, bx, this.eggY - 78, this.taunt.text, 'rgba(220,60,40,.92)', '#fff', 17);
        }

        /* HUD */
        const prog = U.clamp(this.dist / GOAL_M, 0, 1);
        G.UI.hud(ctx, {
          t: this.t, rings: this.play.player.rings,
          shield: this.play.player.shield,
          shieldP: this.play.shieldProgress / this.play.shieldNeed,
          left: Math.floor(this.dist) + ' מ׳',
          left2: 'שיא: ' + Math.floor(G.Save.data.bestRun) + ' מ׳'
        });

        /* מד מרדף */
        const bw = 320, bx = (G.W - bw) / 2;
        G.UI.bar(ctx, bx, 26, bw, 18, prog, '#63e8ff', '#ffd447');
        U.text(ctx, 'המרדף אחרי אגמן', G.W / 2, 60, { size: 15, color: '#dfe9ff' });
        ctx.save();
        const hx = bx + 6 + prog * (bw - 12);
        G.Art.char(ctx, 'sonic', hx, 24, { t: this.t, scale: 0.32, facing: 1, anim: 'run', speed: 400, shadow: false });
        ctx.restore();

        if (this.banner < 1.4 && !this.finished) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.4 - this.banner, 0, 1) * (this.banner < 0.2 ? this.banner * 5 : 1);
          G.UI.banner(ctx, 'פרק 1', 'המרדף!', Math.min(1, this.banner * 2));
          ctx.restore();
        }

        if (this.finished) {
          ctx.fillStyle = 'rgba(6,10,32,.6)'; ctx.fillRect(0, 0, G.W, G.H);
          G.UI.resultCard(ctx, {
            title: 'תפסת אותו!',
            rows: [
              ['מרחק', Math.floor(this.dist) + ' מ׳'],
              ['טבעות', String(this.play.ringsCollected)],
              ['שיא אישי', Math.floor(G.Save.data.bestRun) + ' מ׳']
            ],
            hint: 'לחצו רווח כדי להמשיך'
          });
        }
      }
    });
  };
})(window.G);
