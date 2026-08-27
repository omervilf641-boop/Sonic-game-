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
    ringBlock(x, y, cols, rows) { this.L.ringBlock(x, y, cols, rows); return this; }
    itemBox(x, y, kind) { this.L.itemBox(x, y, kind); return this; }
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
        this.gotTails = false;
        this.eggX = 1500;
        this.eggScreenX = 880;
        this.eggWorldX = 1500;
        this.bombs = [];
        this.bombTimer = 2.0;
        this.catchT = 0;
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
        /* ניקוי מאחור — פעם בכמה זמן, לא בכל פריים */
        this.pruneT = (this.pruneT || 0) - (G.Engine.dt || 0);
        if (this.pruneT > 0) return;
        this.pruneT = 0.75;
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
            this.bombs.length = 0;
            p.opt.autoRun = false;
            p.controlLock = 3;
            p.winT = 1;
            G.Engine.flash('#ffffff', 0.55);
            G.Engine.shake(14, 0.6);
            G.Audio.sfx('break');
            G.Audio.sfx('goal');
            G.Audio.music('victory');
            G.Save.addRings(this.play.ringsCollected);
            if (this.dist > G.Save.data.bestRun) { G.Save.data.bestRun = Math.floor(this.dist); G.Save.save(); }
            /* מתנה: טיילס נפתח כדמות כבר עכשיו, כדי שהילד יבין שיש מה לאסוף */
            this.gotTails = G.Save.unlockChar('tails');
            if (this.gotTails) G.Speech.say('כל הכבוד! טיילס הצטרף אליך. עכשיו אפשר לשחק גם בו.');
          }
        } else {
          this.catchT += dt;
          this.resultT += dt;
          if (this.catchT < 2.2 && Math.random() < dt * 40) {
            G.Engine.particles.smoke(this.eggWorldX + U.rand(-30, 30), this.eggY + U.rand(-10, 20), 'rgba(70,70,80,.55)');
            G.Engine.particles.burst(this.eggWorldX + U.rand(-26, 26), this.eggY, 2, {
              color: ['#ffd447', '#ff6a4a'], speedMax: 150, lifeMax: 0.6
            });
          }
          if (this.resultT > 1.6 && (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap)) {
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
        this.eggY = 190 + Math.sin(this.t * 1.4) * 16 + (this.finished ? this.catchT * 90 : 0);
        this.eggScreenX = U.clamp(this.play.toScreen(this.eggX, 0).x, 560, 880);
        this.eggWorldX = (this.eggScreenX - G.W / 2) / this.play.zoom + this.play.camX;

        /* ----- שלב הסיום: אגמן מפציץ ----- */
        if (!this.finished && prog > 0.70) {
          this.bombTimer -= dt;
          if (this.bombTimer <= 0) {
            this.bombTimer = U.rand(0.9, 1.7);
            this.bombs.push({ x: this.eggWorldX, y: this.eggY + 34, vx: -80, vy: 30, t: 0 });
            G.Audio.sfx('zap');
          }
        }
        for (const bo of this.bombs) {
          bo.t += dt;
          bo.vy += 760 * dt;
          bo.x += bo.vx * dt;
          bo.y += bo.vy * dt;
          if (Math.random() < dt * 16) G.Engine.particles.smoke(bo.x, bo.y, 'rgba(90,90,100,.4)');
          if (bo.y > GROUND_Y - 6) {
            bo.dead = true;
            G.Audio.sfx('thud');
            G.Engine.shake(5, 0.2);
            G.Engine.particles.burst(bo.x, GROUND_Y - 6, 18, {
              color: ['#ff9a3d', '#ffd447', '#8a8aa5'], speedMax: 250, lifeMax: 0.7,
              angle: -Math.PI / 2, spread: 1.4
            });
            if (Math.abs(p.x - bo.x) < 58 && p.y > GROUND_Y - 70) {
              const r = p.hurt(bo.x); if (r) this.play.scatterRings(r.lost);
            }
          } else if (U.circleRect(bo.x, bo.y, 15, p.box)) {
            bo.dead = true;
            const r = p.hurt(bo.x); if (r) this.play.scatterRings(r.lost);
            G.Engine.particles.burst(bo.x, bo.y, 14, { color: ['#ff9a3d', '#ffd447'], speedMax: 220, lifeMax: 0.6 });
          }
        }
        this.bombs = this.bombs.filter(x => !x.dead && x.y < 1000);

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

        /* פצצות (בקואורדינטות עולם) */
        if (this.bombs.length) {
          ctx.save();
          this.play.worldTransform(ctx);
          for (const bo of this.bombs) {
            ctx.save();
            ctx.translate(bo.x, bo.y); ctx.rotate(bo.t * 6);
            ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.2832);
            G.Art.fo(ctx, '#33333f', 2.2);
            ctx.beginPath(); ctx.arc(-5, -5, 4, 0, 6.2832);
            ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
            ctx.beginPath(); ctx.arc(9, -24, 3 + Math.sin(bo.t * 22) * 1.4, 0, 6.2832);
            ctx.fillStyle = '#ffd447'; ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }

        /* אגמן בורח */
        const sx = this.eggScreenX;
        ctx.save();
        if (this.finished) { ctx.translate(sx, this.eggY); ctx.rotate(Math.sin(this.catchT * 9) * 0.35); ctx.translate(-sx, -this.eggY); }
        G.Art.eggmobile(ctx, sx, this.eggY, { t: this.t, facing: -1, angry: true, scale: 0.95 });
        ctx.restore();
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

        if (this.finished && this.catchT < 1.6) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.6 - this.catchT, 0, 1);
          G.UI.banner(ctx, 'תפסת אותו!', 'אגמן נמלט לשער...', Math.min(1, this.catchT * 3));
          ctx.restore();
        }
        if (this.finished && this.catchT >= 1.2) {
          const k = U.clamp((this.catchT - 1.2) * 1.6, 0, 1);
          ctx.save(); ctx.globalAlpha = k * 0.62;
          ctx.fillStyle = '#060a20'; ctx.fillRect(0, 0, G.W, G.H); ctx.restore();
          G.UI.confetti(ctx, this.catchT, k);
          ctx.save(); ctx.globalAlpha = k;
          G.UI.resultCard(ctx, {
            k,
            title: 'תפסת אותו!',
            rows: [
              ['מרחק', Math.floor(this.dist) + ' מ׳'],
              ['טבעות', String(this.play.ringsCollected)],
              ['שיא אישי', Math.floor(G.Save.data.bestRun) + ' מ׳']
            ],
            hint2: G.Save.unlocked('tails') ? 'טיילס הצטרף! אפשר לשחק בו (C במפת הפרקים)' : '',
            hint: 'לחצו רווח כדי להמשיך'
          });
          ctx.restore();
        }

        if (this.finished && this.gotTails && this.catchT > 1.4) {
          const a = U.clamp((this.catchT - 1.4) * 2, 0, 1);
          ctx.save();
          ctx.globalAlpha = a;
          const pop = U.easeOutBack(U.clamp((this.catchT - 1.4) * 1.4, 0, 1));
          ctx.translate(G.W / 2, 74);
          ctx.scale(pop, pop);
          ctx.translate(-G.W / 2, -74);
          G.UI.pill(ctx, G.W / 2 + 24, 62, 'טיילס הצטרף אליך!', 'rgba(20,80,50,.94)', '#8effc0', 21);
          G.Art.char(ctx, 'tails', G.W / 2 - 128, 96, {
            t: this.t, scale: 0.86, facing: 1, anim: 'idle', armUp: true, smile: 'big', shadow: false
          });
          ctx.restore();
        }
      }
    });
  };
})(window.G);
