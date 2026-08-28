/* ============================================================
   מסך פתיחה + מסך הוראות
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.Engine_addTitle = function () {

    G.Engine.add('title', {
      canPause: false,
      enter() {
        this.t = 0;
        this.sel = 0;
        this.runX = -120;
        G.Audio.music('title');
        this.buildMenu();
      },
      buildMenu() {
        const prog = G.Save.data.progress;
        this.items = [];
        if (prog > 0) this.items.push({ label: 'המשך משחק', act: () => G.startStep(Math.min(prog, G.STEPS.length - 1)) });
        this.items.push({ label: prog > 0 ? 'משחק חדש' : 'התחל משחק', act: () => this.newGame() });
        if (prog > 1) this.items.push({ label: 'בחירת שלב', act: () => G.Engine.go('chapters') });
        if (G.Save.unlockedCount() > 1) {
          this.items.push({
            label: 'בחירת דמות (' + G.Save.unlockedCount() + ')',
            act: () => G.Engine.go('charselect', { from: 'title' })
          });
        }
        this.items.push({ label: 'משחק שניים ⚔', act: () => G.Engine.go('versus') });
        this.items.push({ label: 'איך משחקים?', act: () => G.Engine.go('help') });
        this.items.push({
          label: G.Audio.muted ? 'צלילים: כבוי' : 'צלילים: דלוק',
          act: () => { G.Audio.toggleMute(); this.buildMenu(); }
        });
        if (G.Speech.supported) {
          this.items.push({
            label: G.Speech.label(),
            act: () => {
              const on = G.Speech.toggle();
              if (on) G.Speech.say('הקראה דלוקה. עכשיו אני אקרא לך את הסיפור.');
              this.buildMenu();
            }
          });
        }
      },
      newGame() {
        if (G.Save.data.progress > 0 && !this.confirmNew) {
          this.confirmNew = 2.6;
          this.items[this.sel].label = 'בטוח? לחצו שוב';
          return;
        }
        G.Save.reset();
        G.startStep(0);
      },
      update(dt) {
        this.t += dt;
        this.runX += dt * 340;
        if (this.runX > G.W + 160) this.runX = -160;
        if (this.confirmNew) {
          this.confirmNew -= dt;
          if (this.confirmNew <= 0) { this.confirmNew = 0; this.buildMenu(); }
        }
        if (G.Input.pressed('down')) { this.sel = (this.sel + 1) % this.items.length; G.Audio.sfx('move'); }
        if (G.Input.pressed('up')) { this.sel = (this.sel + this.items.length - 1) % this.items.length; G.Audio.sfx('move'); }

        if (G.Input.tap) {
          for (let i = 0; i < this.items.length; i++) {
            const r = this.itemRect(i);
            if (U.pointInRect(G.Input.tap.x, G.Input.tap.y, r)) {
              if (this.sel === i) { G.Audio.sfx('select'); this.items[i].act(); return; }
              this.sel = i; G.Audio.sfx('move'); return;
            }
          }
        } else if (G.Input.pressed('confirm') || G.Input.pressed('jump')) {
          G.Audio.sfx('select');
          this.items[this.sel].act();
        }
      },
      itemRect(i) {
        const w = 300, h = 50;
        return { x: (G.W - w) / 2, y: 262 + i * 60, w, h };
      },
      draw(ctx) {
        const t = this.t;
        G.BG.draw(ctx, 'greenhill', t * 90, 0, t);
        G.BG.groundBlock(ctx, -40, 470, G.W + 80, 120, G.THEMES.greenhill);

        /* סוניק רץ בתחתית */
        G.Art.char(ctx, 'sonic', this.runX, 470, {
          t, scale: 1.25, facing: 1, anim: 'run', speed: 430
        });
        for (let i = 0; i < 2; i++) {
          if (Math.random() < 0.4) G.Engine.particles.dust(this.runX - 14, 470, 1);
        }
        G.Art.badnik(ctx, 'motobug', this.runX - 220, 470, t, { facing: 1 });

        /* טבעות מסתובבות מאחורי הלוגו */
        for (let i = 0; i < 4; i++) {
          const a = t * 0.8 + i * 1.57;
          G.Art.ring(ctx, G.W / 2 + Math.cos(a) * 356, 128 + Math.sin(a * 1.2) * 62, t + i, 0.85);
        }

        /* לוגו */
        ctx.save();
        const bob = Math.sin(t * 1.7) * 5;
        ctx.translate(G.W / 2, 118 + bob);
        const pop = U.easeOutBack(Math.min(1, t * 1.4));
        ctx.scale(pop, pop);
        ctx.save();
        ctx.rotate(-0.03);
        U.text(ctx, 'סוניק', 0, 0, {
          size: 84, color: '#3fa9ff', outline: 15, outlineColor: '#0b3f77'
        });
        ctx.restore();
        U.text(ctx, 'הרפתקת העולמות', 0, 62, {
          size: 34, color: '#ffd447', outline: 9, outlineColor: '#8a5000'
        });
        ctx.restore();

        /* תפריט */
        this.items.forEach((it, i) => {
          const r = this.itemRect(i);
          G.UI.button(ctx, r.x, r.y, r.w, r.h, it.label, i === this.sel);
        });

        U.text(ctx, 'לגילאי 5-8 · אין דרך להפסיד, רק ליהנות', G.W / 2, G.H - 26,
          { size: 16, color: '#ffffff', outline: 4 });
      }
    });

    /* ---------------- מסך הוראות ---------------- */
    G.Engine.add('help', {
      canPause: false,
      enter() { this.t = 0; },
      update(dt) {
        this.t += dt;
        if (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.pressed('pause') || G.Input.tap) {
          G.Audio.sfx('back');
          G.Engine.go('title');
        }
      },
      draw(ctx) {
        const t = this.t;
        G.BG.draw(ctx, 'skyzone', t * 30, 0, t);
        ctx.fillStyle = 'rgba(6,10,32,.66)'; ctx.fillRect(0, 0, G.W, G.H);
        G.UI.panel(ctx, 70, 46, G.W - 140, G.H - 110, '#16215a');
        U.text(ctx, 'איך משחקים?', G.W / 2, 92, { size: 36, color: '#ffd447' });

        const rows = [
          ['◀ ▶  או  A / D', 'ריצה שמאלה וימינה'],
          ['רווח  /  ▲  /  W', 'קפיצה (החזקה = קפיצה גבוהה)'],
          ['▼ תוך כדי ריצה', 'להתגלגל ככדור ולשבור רובוטים'],
          ['▼ + רווח ואז שחרור', 'ספין־דאש: זינוק מהיר'],
          ['X  /  F', 'מכה! לכל דמות מהלך משלה'],
          ['P  /  Esc', 'הפסקה'],
          ['במסך מגע', 'הכפתורים מופיעים לבד']
        ];
        rows.forEach((r, i) => {
          const y = 146 + i * 44;
          U.roundRect(ctx, 110, y - 18, G.W - 220, 36, 10);
          ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.10)'; ctx.fill();
          U.text(ctx, r[0], G.W - 140, y, { size: 19, align: 'right', color: '#ffd447' });
          U.text(ctx, r[1], 140, y, { size: 18, align: 'left', color: '#eaf0ff' });
        });

        U.text(ctx, 'אספו טבעות — הן מגינות עליכם!', G.W / 2, 438, { size: 19, color: '#8effc0' });
        U.text(ctx, 'אי אפשר להפסיד: תמיד חוזרים ומנסים שוב.', G.W / 2, 466, { size: 17, color: '#bcd0ff' });
        U.text(ctx, 'לחצו על כל כפתור לחזרה', G.W / 2, G.H - 40, { size: 17, color: '#9fb0e0' });

        G.Art.char(ctx, 'sonic', 150, 400, { t, scale: 1.1, facing: 1, anim: 'run', speed: 400 });
        G.Art.char(ctx, 'tails', G.W - 150, 400, { t, scale: 1.0, facing: -1, anim: 'idle' });
      }
    });
  };
})(window.G);
