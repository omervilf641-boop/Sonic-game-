/* ============================================================
   פרק 3 — מרוץ נגד רובוטי אגמן (בלי סכנות, רק שעון)
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.Engine_addTimeAttack = function () {
    G.Engine.add('race', {
      canPause: true,
      needsTouch: true,

      enter(params) {
        this.stepIndex = params.step;
        this.levelKey = params.level;
        this.restart();
      },

      restart() {
        const L = G.LEVELS[this.levelKey]();
        this.L = L;
        this.medals = L.medals;
        this.play = new G.LevelPlay(L, {
          mode: 'race', hazards: false,
          onGoal: () => this.onGoal()
        });
        this.play.player.opt.canRoll = true;
        this.t = 0;
        this.time = 0;
        this.count = 3.2;          if (this.leadMsg) {
          ctx.save(); ctx.globalAlpha = Math.min(1, this.leadMsg.t * 1.6);
          G.UI.pill(ctx, G.W / 2, 96, this.leadMsg.text, 'rgba(10,18,44,.85)', this.leadMsg.color, 19);
          ctx.restore();
        }

        /* ספירה לאחור */
        this.finished = false;
        this.resultT = 0;
        this.medal = null;
        this.newBest = false;
        /* היריב — רובוט שרץ בקצב קבוע */
        this.rivalX = L.spawn.x;
        this.rivalTime = (L.rival && L.rival.time) || 35;
        this.rivalSpeed = (L.goalX - L.spawn.x) / this.rivalTime;
        this.rivalName = (L.rival && L.rival.name) || 'רובוט';
        this.rivalDone = false;
        this.beatRival = false;
        this.leadMsg = null;
        this.wasAhead = true;
        this.play.player.controlLock = 99;
        G.Audio.music('race');
        this.banner = 0;
      },

      onGoal() {
        this.finished = true;
        const key = 'step' + this.stepIndex;
        this.medal = this.time <= this.medals.gold ? 'gold'
                  : this.time <= this.medals.silver ? 'silver'
                  : this.time <= this.medals.bronze ? 'bronze' : null;
        this.beatRival = this.time < this.rivalTime;
        if (this.beatRival) { this.play.ringsCollected += 20; G.Save.addRings(20); }
        this.newBest = G.Save.setBestTime(key, this.time);
        if (this.medal) G.Save.setMedal(key, this.medal);
        G.Save.addRings(this.play.ringsCollected);
        this.gotStar = this.play.ringsCollected >= this.play.ringTarget;
        if (this.gotStar) G.Save.setStar(this.stepIndex);
        G.Audio.sfx(this.medal ? 'medal' : 'goal');
        G.Audio.music('victory');
      },

      update(dt) {
        this.t += dt;
        if (this.banner < 2) this.banner += dt * 0.8;

        if (this.count > 0) {
          const prev = Math.ceil(this.count);
          this.count -= dt;
          const now = Math.ceil(this.count);
          if (now !== prev && now >= 0) G.Audio.sfx(now === 0 ? 'goal' : 'select');
          if (this.count <= 0) this.play.player.controlLock = 0;
          this.play.update(0);
          return;
        }

        if (!this.finished) {
          this.time += dt;
          this.rivalX += this.rivalSpeed * dt;
          if (!this.rivalDone && this.rivalX >= this.L.goalX) {
            this.rivalDone = true;
            this.leadMsg = { text: this.rivalName + ' הגיע לסיום!', t: 2.6, color: '#ff9a8a' };
            G.Audio.sfx('lose');
          }
          /* התראה כשהיריב עוקף או כשעוקפים אותו */
          const ahead = this.play.player.x >= this.rivalX;
          if (ahead !== this.wasAhead) {
            this.wasAhead = ahead;
            this.leadMsg = ahead
              ? { text: 'עקפת את ' + this.rivalName + '!', t: 2.0, color: '#8effc0' }
              : { text: this.rivalName + ' עקף אותך!', t: 2.0, color: '#ff9a8a' };
            G.Audio.sfx(ahead ? 'checkpoint' : 'back');
          }
        }
        this.play.update(dt);
        if (this.leadMsg) { this.leadMsg.t -= dt; if (this.leadMsg.t <= 0) this.leadMsg = null; }

        /* מיקום היריב על הקרקע */
        const gy = this.L.world.groundAt(this.rivalX, 0);
        this.play.rival = {
          x: this.rivalX,
          y: (gy === Infinity ? 520 : gy)
        };

        if (this.finished) {
          this.resultT += dt;
          if (this.resultT > 1.4 && (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap)) {
            G.Save.complete(this.stepIndex);
            G.nextStep(this.stepIndex);
          }
        }
      },

      draw(ctx) {
        this.play.draw(ctx);

        const prog = U.clamp(this.play.player.x / this.L.goalX, 0, 1);
        const rprog = U.clamp(this.rivalX / this.L.goalX, 0, 1);

        G.UI.hud(ctx, {
          t: this.t, rings: this.play.player.rings,
          shield: this.play.player.shield,
          shieldP: this.play.shieldProgress / this.play.shieldNeed,
          left: U.fmtTime(this.time),
          left2: this.L.name
        });

        /* מד מרוץ עם שני מתחרים */
        const bw = 340, bx = (G.W - bw) / 2;
        G.UI.bar(ctx, bx, 26, bw, 16, prog, '#63e8ff', '#8effc0');
        ctx.save();
        ctx.globalAlpha = 0.85;
        G.Art.badnik(ctx, 'racer', bx + 6 + rprog * (bw - 12), 22, this.t, { scale: 0.30, facing: 1 });
        ctx.restore();
        G.Art.char(ctx, 'sonic', bx + 6 + prog * (bw - 12), 24,
          { t: this.t, scale: 0.30, facing: 1, anim: 'run', speed: 400, shadow: false });

        /* יעדי מדליות */
        const my = 56;
        U.text(ctx, 'זהב ' + U.fmtTime(this.medals.gold) + '  ·  כסף ' + U.fmtTime(this.medals.silver) +
          '  ·  ארד ' + U.fmtTime(this.medals.bronze), G.W / 2, my, { size: 14, color: '#cfe0ff' });

        if (this.leadMsg) {
          ctx.save(); ctx.globalAlpha = Math.min(1, this.leadMsg.t * 1.6);
          G.UI.pill(ctx, G.W / 2, 96, this.leadMsg.text, 'rgba(10,18,44,.85)', this.leadMsg.color, 19);
          ctx.restore();
        }

        /* ספירה לאחור */
        if (this.count > 0) {
          const n = Math.ceil(this.count);
          const frac = this.count - Math.floor(this.count);
          ctx.save();
          ctx.translate(G.W / 2, G.H / 2 - 20);
          const s = 1 + (1 - frac) * 0.7;
          ctx.scale(s, s);
          ctx.globalAlpha = Math.min(1, frac * 2.2);
          U.text(ctx, n > 3 ? 'מוכנים?' : (n > 0 ? String(n) : 'צאו!'), 0, 0,
            { size: n > 3 ? 54 : 96, color: '#ffd447', outline: 12, outlineColor: '#7a3a00' });
          ctx.restore();
        }

        if (this.banner < 1.6 && this.count <= 0) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.6 - this.banner, 0, 1);
          G.UI.banner(ctx, 'פרק 3', 'מרוץ!', Math.min(1, this.banner * 2));
          ctx.restore();
        }

        if (this.finished) {
          const k = U.clamp(this.resultT * 1.6, 0, 1);
          ctx.save(); ctx.globalAlpha = k * 0.62;
          ctx.fillStyle = '#060a20'; ctx.fillRect(0, 0, G.W, G.H);
          ctx.restore();
          if (this.medal || this.beatRival) G.UI.confetti(ctx, this.resultT, k);
          ctx.save(); ctx.globalAlpha = k;
          const key = 'step' + this.stepIndex;
          G.UI.resultCard(ctx, {
            k,
            title: this.medal ? 'מדליית ' + ({ gold: 'זהב!', silver: 'כסף!', bronze: 'ארד!' })[this.medal] : 'סיימת!',
            rows: [
              ['הזמן שלך', U.fmtTime(this.time)],
              [this.rivalName, U.fmtTime(this.rivalTime) + (this.beatRival ? '   ניצחת! 🏆' : '')],
              ['טבעות', this.play.ringsCollected + ' / ' + this.play.ringTarget + (this.gotStar ? '  ⭐' : '')]
            ],
            hint: this.resultT > 1.4 ? 'לחצו רווח כדי להמשיך' : ''
          });
          if (this.medal) {
            G.Art.medal(ctx, G.W / 2, 92, this.medal, 1.45 + Math.sin(this.t * 3) * 0.06);
          }
          if (this.newBest) U.text(ctx, '⭐ שיא חדש! ⭐', G.W / 2, G.H / 2 + 76, { size: 19, color: '#8effc0' });
          ctx.restore();
        }
      }
    });
  };
})(window.G);
