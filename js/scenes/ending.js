/* ============================================================
   מסך סיום — סיכום ההרפתקה
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  G.Engine_addEnding = function () {
    G.Engine.add('ending', {
      canPause: false,
      enter(params) {
        this.t = 0;
        this.sel = 0;
        this.final = !!(params && params.final);
        this.stepIndex = params ? params.step : 15;
        G.Audio.music('victory');
        G.Save.data.finished = true;
        G.Save.save();
        this.confetti = [];
        for (let i = 0; i < 90; i++) {
          this.confetti.push({
            x: U.rand(0, G.W), y: U.rand(-G.H, 0),
            vx: U.rand(-30, 30), vy: U.rand(60, 170),
            s: U.rand(4, 10), rot: U.rand(0, 6.3), spin: U.rand(-5, 5),
            c: U.pick(['#ffd447', '#63e8ff', '#ff7ab8', '#8effc0', '#ffffff'])
          });
        }
        this.items = [];
        if (!this.final) {
          this.items.push({
            label: 'הרפתקה 2 — רסיסי הפריזמה!',
            act: () => { G.Save.complete(this.stepIndex); G.startStep(this.stepIndex + 1); }
          });
        }
        this.items.push({ label: 'לשחק שוב', act: () => G.Engine.go('chapters') });
        this.items.push({ label: 'מסך פתיחה', act: () => G.Engine.go('title') });
      },
      update(dt) {
        this.t += dt;
        for (const c of this.confetti) {
          c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.spin * dt;
          if (c.y > G.H + 20) { c.y = -20; c.x = U.rand(0, G.W); }
        }
        if (G.Input.pressed('down')) { this.sel = (this.sel + 1) % this.items.length; G.Audio.sfx('move'); }
        if (G.Input.pressed('up')) { this.sel = (this.sel + this.items.length - 1) % this.items.length; G.Audio.sfx('move'); }
        if (G.Input.tap) {
          for (let i = 0; i < this.items.length; i++) {
            const r = this.itemRect(i);
            if (U.pointInRect(G.Input.tap.x, G.Input.tap.y, r)) {
              if (this.sel === i) { G.Audio.sfx('select'); this.items[i].act(); return; }
              this.sel = i; return;
            }
          }
        } else if (G.Input.pressed('confirm') || G.Input.pressed('jump')) {
          G.Audio.sfx('select');
          this.items[this.sel].act();
        }
      },
      itemRect(i) {
        const n = this.items.length;
        if (n <= 2) return { x: G.W / 2 + (i === 0 ? 14 : -288), y: 466, w: 274, h: 48 };
        if (i === 0) return { x: G.W / 2 - 190, y: 418, w: 380, h: 46 };
        return { x: G.W / 2 + (i === 1 ? 14 : -288), y: 476, w: 274, h: 44 };
      },
      draw(ctx) {
        const t = this.t;
        const th = this.final ? 'greenhill' : 'greenhill';
        G.BG.draw(ctx, th, t * 40, 0, t);
        G.BG.groundBlock(ctx, -40, 436, G.W + 80, 160, G.THEMES[th], { outline: false, radius: 0 });

        /* קונפטי */
        for (const c of this.confetti) {
          ctx.save();
          ctx.translate(c.x, c.y); ctx.rotate(c.rot);
          ctx.fillStyle = c.c;
          ctx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2);
          ctx.restore();
        }

        /* כל החבורה */
        const all = this.final ? ['dread', 'nine', 'knuckles', 'sonic', 'tails', 'thorn', 'amy']
                               : ['shadow', 'silver', 'knuckles', 'tails', 'sonic', 'amy', 'cream'];
        all.forEach((id, i) => {
          const x = 110 + i * 123;
          const bob = Math.sin(t * 3 + i * 0.7) * 6;
          G.Art.char(ctx, id, x, 436 - Math.abs(bob), {
            t: t + i * 0.4, scale: id === 'sonic' ? 1.35 : 1.1,
            facing: i < 3 ? 1 : -1, anim: 'idle', armUp: true, smile: 'big',
            hammer: id === 'amy' || id === 'thorn'
          });
        });

        ctx.save();
        ctx.translate(G.W / 2, 96);
        const pop = U.easeOutBack(Math.min(1, t * 1.2));
        ctx.scale(pop, pop);
        U.text(ctx, this.final ? 'העולם חזר לעצמו!' : 'סיימת את הרפתקה 1!', 0, 0,
          { size: this.final ? 50 : 46, color: '#ffd447', outline: 12, outlineColor: '#7a3a00' });
        ctx.restore();

        const d = G.Save.data;
        const rows = this.final ? [
          ['רסיסי פריזמה', (d.shards || 0) + '/3'],
          ['דמויות שנפתחו', G.Save.unlockedCount() + '/10'],
          ['סה״כ טבעות', String(d.totalRings)]
        ] : [
          ['חברים שהוצלו', d.rescued.length + '/6'],
          ['סה״כ טבעות', String(d.totalRings)],
          ['מרחק שיא במרדף', Math.floor(d.bestRun) + ' מ׳']
        ];
        G.UI.panel(ctx, G.W / 2 - 230, 142, 460, 186, '#16215a');
        rows.forEach((r, i) => {
          U.text(ctx, r[0], G.W / 2 + 190, 184 + i * 44, { size: 19, align: 'right', color: '#bcd0ff' });
          U.text(ctx, r[1], G.W / 2 - 190, 184 + i * 44, { size: 22, align: 'left', color: '#ffffff' });
        });
        const meds = Object.values(d.medals);
        if (meds.length) {
          meds.forEach((m, i) => G.Art.medal(ctx, G.W / 2 - 60 + i * 44, 306, m, 0.72));
        }

        this.items.forEach((it, i) => {
          const r = this.itemRect(i);
          G.UI.button(ctx, r.x, r.y, r.w, r.h, it.label, i === this.sel);
        });
      }
    });
  };
})(window.G);
