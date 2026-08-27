/* ============================================================
   מסך בחירת דמות — כל חבר שמצילים הופך לדמות שאפשר לשחק בה
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const ORDER = ['sonic', 'tails', 'knuckles', 'amy', 'cream', 'silver', 'shadow', 'nine', 'dread', 'thorn'];
  const WHERE = {
    tails: 'יער הלחש', knuckles: 'יער הלחש',
    amy: 'פסגת הקרח', cream: 'פסגת הקרח',
    silver: 'הר האש', shadow: 'הר האש',
    nine: 'ניו־יוק סיטי', dread: 'מרוץ הפיראטים', thorn: 'מבוך הג׳ונגל'
  };

  G.Engine_addCharSelect = function () {
    G.Engine.add('charselect', {
      canPause: false,

      enter(params) {
        this.from = (params && params.from) || 'chapters';
        this.t = 0;
        this.sel = Math.max(0, ORDER.indexOf(G.Save.activeCharacter()));
        this.pop = 0;
        G.Audio.music('title');
      },

      slotRect(i) {
        const n = ORDER.length, w = 88, gap = 6;
        const total = n * w + (n - 1) * gap;
        const x0 = (G.W - total) / 2;
        /* מימין לשמאל */
        return { x: x0 + (n - 1 - i) * (w + gap), y: 400, w, h: 112 };
      },

      move(d) {
        this.sel = U.clamp(this.sel + d, 0, ORDER.length - 1);
        this.pop = 1;
        G.Audio.sfx('move');
      },

      confirm() {
        const id = ORDER[this.sel];
        if (!G.Save.unlocked(id)) {
          G.Audio.sfx('back');
          this.deny = 1.8;
          return;
        }
        G.Save.setCharacter(id);
        G.Audio.sfx('select');
        G.Engine.go(this.from);
      },

      update(dt) {
        this.t += dt;
        if (this.pop > 0) this.pop -= dt * 3.2;
        if (this.deny > 0) this.deny -= dt;

        /* RTL: חץ ימינה מזיז אחורה ברשימה */
        if (G.Input.pressed('right')) this.move(-1);
        if (G.Input.pressed('left')) this.move(1);

        if (G.Input.tap) {
          const p = G.Input.tap;
          if (p.x > G.W - 130 && p.y < 60) { G.Audio.sfx('back'); G.Engine.go(this.from); return; }
          for (let i = 0; i < ORDER.length; i++) {
            if (U.pointInRect(p.x, p.y, this.slotRect(i))) {
              if (this.sel === i) { this.confirm(); return; }
              this.sel = i; this.pop = 1; G.Audio.sfx('move'); return;
            }
          }
          this.confirm();
          return;
        }
        if (G.Input.pressed('confirm') || G.Input.pressed('jump')) this.confirm();
        if (G.Input.pressed('pause') || G.Input.pressed('charsel')) {
          G.Audio.sfx('back'); G.Engine.go(this.from);
        }
      },

      draw(ctx) {
        const t = this.t;
        G.BG.draw(ctx, 'greenhill', t * 26, 0, t);
        ctx.fillStyle = 'rgba(6,10,32,.6)'; ctx.fillRect(0, 0, G.W, G.H);

        U.text(ctx, 'בחירת דמות', G.W / 2, 48, { size: 36, color: '#ffd447' });

        const id = ORDER[this.sel];
        const c = G.CHARS[id];
        const open = G.Save.unlocked(id);

        /* ----- תצוגה גדולה ----- */
        const bob = Math.sin(t * 2.2) * 5;
        ctx.save();
        ctx.globalAlpha = open ? 1 : 0.35;
        if (!open) ctx.filter = 'grayscale(1)';
        const sc = 2.25 + Math.max(0, this.pop) * 0.12;
        G.Art.char(ctx, id, 232, 330 + bob, {
          t, scale: sc, facing: -1, anim: 'idle',
          armUp: open && Math.sin(t * 0.9) > 0.4,
          hammer: id === 'amy' || id === 'thorn', smile: 'big'
        });
        ctx.restore();

        /* טבעות מסתובבות מסביב */
        if (open) {
          for (let i = 0; i < 3; i++) {
            const a = t * 1.1 + i * 2.1;
            G.Art.ring(ctx, 232 + Math.cos(a) * 118, 250 + Math.sin(a) * 34, t + i, 0.62);
          }
        }

        /* ----- כרטיס מידע ----- */
        G.UI.panel(ctx, 440, 96, 460, 268, '#16215a');
        U.text(ctx, c.name, 872, 146, { size: 40, align: 'right', color: open ? '#ffffff' : '#8a95bd' });

        if (open) {
          U.roundRect(ctx, 476, 178, 388, 40, 12);
          ctx.fillStyle = 'rgba(255,212,71,.16)'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,212,71,.55)'; ctx.stroke();
          U.text(ctx, 'יכולת: ' + c.abilityName, 848, 198, { size: 21, align: 'right', color: '#ffd447' });
          U.text(ctx, c.abilityHint, 848, 240, { size: 18, align: 'right', color: '#dbe6ff' });
          const isCur = G.Save.activeCharacter() === id;
          G.UI.button(ctx, 590, 288, 200, 46, isCur ? 'נבחר ✓' : 'בחרו אותי!', !isCur);
        } else {
          U.text(ctx, '🔒 עדיין נעול', 848, 200, { size: 22, align: 'right', color: '#ff9a8a' });
          U.text(ctx, 'סיימו את "' + (WHERE[id] || 'פרק 4') + '" כדי לפתוח', 848, 242,
            { size: 18, align: 'right', color: '#bcd0ff' });
          U.text(ctx, 'ואז אפשר יהיה לשחק בו', 848, 274, { size: 16, align: 'right', color: '#8a95bd' });
        }

        /* ----- רצועת דמויות ----- */
        ORDER.forEach((cid, i) => {
          const r = this.slotRect(i);
          const on = i === this.sel;
          const un = G.Save.unlocked(cid);
          const lift = on ? -6 : 0;
          ctx.save();
          ctx.translate(0, lift);
          U.roundRect(ctx, r.x, r.y, r.w, r.h, 14);
          ctx.fillStyle = un ? 'rgba(24,34,88,.88)' : 'rgba(16,20,44,.85)';
          ctx.fill();
          ctx.lineWidth = on ? 4 : 2;
          ctx.strokeStyle = on ? '#ffd447' : 'rgba(255,255,255,.2)';
          U.roundRect(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();

          ctx.save();
          ctx.globalAlpha = un ? 1 : 0.3;
          if (!un) ctx.filter = 'grayscale(1)';
          G.Art.char(ctx, cid, r.x + r.w / 2, r.y + r.h - 24, {
            t: t + i * 0.5, scale: 0.54, facing: -1, anim: 'idle', shadow: false
          });
          ctx.restore();

          U.text(ctx, G.CHARS[cid].name, r.x + r.w / 2, r.y + r.h - 10,
            { size: 12, color: un ? '#ffffff' : '#78809f' });
          if (!un) U.text(ctx, '🔒', r.x + r.w / 2, r.y + 26, { size: 20, shadow: false });
          ctx.restore();
        });

        if (this.deny > 0) {
          ctx.save(); ctx.globalAlpha = Math.min(1, this.deny);
          G.UI.pill(ctx, G.W / 2, 372, 'צריך קודם להציל אותו!', 'rgba(180,40,30,.9)', '#fff', 18);
          ctx.restore();
        }

        G.UI.pill(ctx, G.W - 68, 32, 'חזרה', 'rgba(10,14,36,.75)', '#fff', 16);
        U.text(ctx, 'חצים לבחירה · רווח לאישור', 160, G.H - 14, { size: 14, color: '#9fb0e0' });
      }
    });
  };
})(window.G);
