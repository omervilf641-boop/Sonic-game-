/* ============================================================
   פרק 2 — פלטפורמר קלאסי בשלבים
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.Engine_addPlatform = function () {
    G.Engine.add('platform', {
      canPause: true,
      needsTouch: true,

      enter(params) {
        this.stepIndex = params.step;
        this.levelKey = params.level;
        this.chapterTitle = params.title || 'פרק 2';
        this.restart();
      },

      restart() {
        const L = G.LEVELS[this.levelKey]();
        this.L = L;
        this.play = new G.LevelPlay(L, {
          mode: 'platform', hazards: true,
          onGoal: () => this.onGoal()
        });
        this.t = 0;
        this.time = 0;
        this.finished = false;
        this.resultT = 0;
        this.banner = 0;
        G.Audio.music('zone');
      },

      onGoal() {
        this.finished = true;
        G.Audio.music('victory');
        G.Save.addRings(this.play.ringsCollected);
        this.gotStar = this.play.ringsCollected >= this.play.ringTarget;
        if (this.gotStar) { G.Save.setStar(this.stepIndex); G.Audio.sfx('medal'); }
      },

      update(dt) {
        this.t += dt;
        if (!this.finished) this.time += dt;
        this.play.update(dt);
        if (this.banner < 2) this.banner += dt * 0.75;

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
        G.UI.hud(ctx, {
          t: this.t, rings: this.play.player.rings,
          shield: this.play.player.shield,
          shieldP: this.play.shieldProgress / this.play.shieldNeed,
          left: this.L.name,
          left2: U.fmtTime(this.time)
        });

        /* מד התקדמות */
        const bw = 280, bx = (G.W - bw) / 2;
        G.UI.bar(ctx, bx, 24, bw, 14, prog, '#8effc0', '#63e8ff');
        ctx.save();
        G.Art.char(ctx, 'sonic', bx + 6 + prog * (bw - 12), 22,
          { t: this.t, scale: 0.28, facing: 1, anim: 'run', speed: 300, shadow: false });
        ctx.restore();
        U.text(ctx, '🏁', bx + bw - 4, 31, { size: 15, shadow: false });

        if (this.banner < 1.6) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.6 - this.banner, 0, 1);
          G.UI.banner(ctx, this.chapterTitle, this.L.name, Math.min(1, this.banner * 2));
          ctx.restore();
        }

        if (this.finished) {
          const k = U.clamp(this.resultT * 1.6, 0, 1);
          ctx.save();
          ctx.globalAlpha = k * 0.62;
          ctx.fillStyle = '#060a20'; ctx.fillRect(0, 0, G.W, G.H);
          ctx.restore();
          G.UI.confetti(ctx, this.resultT, k);
          ctx.save();
          ctx.globalAlpha = k;
          G.UI.resultCard(ctx, {
            k,
            title: 'שלב הושלם!',
            rows: [
              ['זמן', U.fmtTime(this.time)],
              ['טבעות', this.play.ringsCollected + '/' + this.play.ringTarget + (this.gotStar ? '  ⭐' : '')],
              ['רובוטים', String(Math.floor((this.play.score || 0) / 100))]
            ],
            hint2: (function () {
              const rw = G.STEP_REWARDS && G.STEP_REWARDS[this.stepIndex];
              return rw && rw.char ? 'רסיס נאסף! ' + G.CHARS[rw.char].name + ' הצטרף אליך' : '';
            }).call(this),
            hint: this.resultT > 1.4 ? 'לחצו רווח כדי להמשיך' : ''
          });
          ctx.restore();
        }
      }
    });
  };
})(window.G);
