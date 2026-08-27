/* ============================================================
   פרק 4 — הצלת החברים (עולם פתוח, בלי סכנות, בלי שעון)
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.Engine_addRescue = function () {
    G.Engine.add('rescue', {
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
        this.need = L.capsules.length;
        this.play = new G.LevelPlay(L, {
          mode: 'rescue', hazards: false,
          blockedChars: L.capsules.map(c => c.who),
          onRescue: (who) => this.onRescue(who)
        });
        this.t = 0;
        this.freed = 0;
        this.finished = false;
        this.resultT = 0;
        this.speech = null;
        this.banner = 0;
        G.Audio.music('calm');
      },

      onRescue(who) {
        this.freed++;
        this.newFriend = { who, t: 4.2 };
        const lines = G.RESCUE_LINES[who] || ['תודה, סוניק!'];
        this.speech = { who, text: lines[0], t: 3.4 };
        G.Speech.say(G.CHARS[who].name + ': ' + lines[0], { pitch: who === 'cream' ? 1.35 : 1.08 });
        if (this.freed >= this.need) {
          this.finishSoon = 2.6;
          this.gotStar = this.play.ringsCollected >= this.play.ringTarget;
          if (this.gotStar) G.Save.setStar(this.stepIndex);
          G.Audio.music('victory');
        }
      },

      update(dt) {
        this.t += dt;
        this.play.update(dt);
        if (this.banner < 2) this.banner += dt * 0.75;
        if (this.speech) { this.speech.t -= dt; if (this.speech.t <= 0) this.speech = null; }
        if (this.newFriend) { this.newFriend.t -= dt; if (this.newFriend.t <= 0) this.newFriend = null; }

        if (this.finishSoon > 0 && !this.finished) {
          this.finishSoon -= dt;
          if (this.finishSoon <= 0) this.finished = true;
        }
        if (this.finished) {
          this.resultT += dt;
          if (this.resultT > 1.0 && (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap)) {
            G.Save.complete(this.stepIndex);
            G.nextStep(this.stepIndex);
          }
        }
      },

      draw(ctx) {
        this.play.draw(ctx);

        /* חצים שמצביעים לעבר קפסולות שלא נפתחו */
        const p = this.play.player;
        for (const c of this.L.capsules) {
          if (c.pressed) continue;
          const scr = this.play.toScreen(c.x, c.y - 50);
          const sx = scr.x, sy = scr.y;
          if (sx > 40 && sx < G.W - 40 && sy > 40 && sy < G.H - 40) continue;
          const ang = Math.atan2(c.y - 50 - p.y + 24, c.x - p.x);
          const ex = U.clamp(sx, 56, G.W - 56);
          const ey = U.clamp(sy, 80, G.H - 80);
          G.Art.arrow(ctx, ex, ey, this.t, ang, '#8effc0');
        }

        G.UI.hud(ctx, {
          t: this.t, rings: this.play.player.rings,
          shield: this.play.player.shield,
          shieldP: this.play.shieldProgress / this.play.shieldNeed,
          left: this.L.name,
          left2: 'גבישים: ' + this.play.gemsGot + '/' + this.L.gems.length
        });

        /* מונה חברים */
        const cx = G.W / 2;
        G.UI.pill(ctx, cx, 32, 'חברים ששוחררו: ' + this.freed + '/' + this.need,
          'rgba(10,18,44,.75)', this.freed >= this.need ? '#8effc0' : '#fff', 18);

        /* דיבור של החבר */
        if (this.speech) {
          const a = U.clamp(this.speech.t, 0, 1);
          ctx.save(); ctx.globalAlpha = a;
          const w = U.measure(ctx, this.speech.text, 20, 700) + 120;
          U.roundRect(ctx, (G.W - w) / 2, G.H - 118, w, 66, 16);
          ctx.fillStyle = 'rgba(12,20,50,.9)'; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = '#8effc0'; ctx.stroke();
          G.Art.char(ctx, this.speech.who, (G.W - w) / 2 + 46, G.H - 60,
            { t: this.t, scale: 0.6, facing: 1, anim: 'idle', smile: 'big', shadow: false });
          U.text(ctx, this.speech.text, (G.W + w) / 2 - 30, G.H - 86,
            { size: 20, align: 'right', color: '#eaf0ff' });
          ctx.restore();
        }

        if (this.newFriend && !this.finished) {
          const a = U.clamp(this.newFriend.t, 0, 1);
          ctx.save(); ctx.globalAlpha = a;
          G.UI.pill(ctx, G.W / 2, 132,
            'נפתחה דמות חדשה: ' + G.CHARS[this.newFriend.who].name + '!',
            'rgba(20,80,50,.9)', '#8effc0', 19);
          ctx.restore();
        }

        if (this.banner < 1.6) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.6 - this.banner, 0, 1);
          G.UI.banner(ctx, 'פרק 4', this.L.name, Math.min(1, this.banner * 2));
          ctx.restore();
        }

        if (this.finished) {
          const k = U.clamp(this.resultT * 1.6, 0, 1);
          ctx.save(); ctx.globalAlpha = k * 0.62;
          ctx.fillStyle = '#060a20'; ctx.fillRect(0, 0, G.W, G.H);
          ctx.restore();
          G.UI.confetti(ctx, this.resultT, k);
          ctx.save(); ctx.globalAlpha = k;
          G.UI.resultCard(ctx, {
            k,
            title: 'העולם שוחרר!',
            rows: [
              ['חברים', this.freed + '/' + this.need],
              ['גבישים', this.play.gemsGot + '/' + this.L.gems.length],
              ['טבעות', this.play.ringsCollected + '/' + this.play.ringTarget + (this.gotStar ? '  ⭐' : '')]
            ],
            hint2: (function () {
              const rw = G.STEP_REWARDS && G.STEP_REWARDS[this.stepIndex];
              return rw && rw.char ? 'רסיס נאסף! ' + G.CHARS[rw.char].name + ' הצטרפה אליך'
                                   : 'עכשיו אפשר לשחק בהם! (C במפת הפרקים)';
            }).call(this),
            hint: this.resultT > 1.0 ? 'לחצו רווח כדי להמשיך' : ''
          });
          this.L.capsules.forEach((c, i) => {
            G.Art.char(ctx, c.who, G.W / 2 - 60 + i * 120, 168,
              { t: this.t, scale: 0.8, facing: i ? -1 : 1, anim: 'idle', armUp: true, smile: 'big', shadow: false });
          });
          ctx.restore();
        }
      }
    });
  };
})(window.G);
