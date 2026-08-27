/* ============================================================
   נגן הקאט־סצנות
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const SPEAKER = {
    sonic: { name: 'סוניק', color: '#63a9f5' },
    tails: { name: 'טיילס', color: '#ffc76a' },
    knuckles: { name: 'נאקלס', color: '#ff7a72' },
    amy: { name: 'איימי', color: '#ffa8d6' },
    cream: { name: 'קרים', color: '#fff5dd' },
    silver: { name: 'סילבר', color: '#dfe6ef' },
    shadow: { name: 'שאדו', color: '#b0b0c8' },
    eggman: { name: 'ד"ר אגמן', color: '#ff8a6a' },
    nine: { name: 'ניין', color: '#8fa4c8' },
    dread: { name: 'קפטן דרד', color: '#f06a5e' },
    thorn: { name: 'ת׳ורן רוז', color: '#a8e05a' }
  };

  G.Engine_addCutscene = function () {
    G.Engine.add('cutscene', {
      canPause: false,

      enter(params) {
        this.story = G.STORY[params.id];
        this.stepIndex = params.step;
        this.bi = 0;
        this.li = 0;
        this.t = 0;
        this.beatT = 0;
        this.typed = 0;
        this.done = false;
        if (this.story && this.story.music) G.Audio.music(this.story.music);
        this.initBeat();
      },

      initBeat() {
        const b = this.story.beats[this.bi];
        this.beatT = 0;
        this.li = 0;
        this.typed = 0;
        this.spoken = -1;
        this.actors = (b.actors || []).map(a => Object.assign({}, a, { _x: a.x, _y: a.y, alpha: 1 }));
        this.egg = b.eggmobile ? Object.assign({}, b.eggmobile, { _x: b.eggmobile.x, _y: b.eggmobile.y }) : null;
        this.firedSfx = {};
        this.firedFlash = false;
        this.firedShake = false;
      },

      update(dt) {
        this.t += dt;
        this.beatT += dt;
        const b = this.story.beats[this.bi];
        if (!b) return;

        /* אפקטים מתוזמנים */
        if (b.flashAt != null && !this.firedFlash && this.beatT > b.flashAt) {
          this.firedFlash = true; G.Engine.flash('#ffffff', 0.85);
        }
        if (b.shakeAt != null && !this.firedShake && this.beatT > b.shakeAt) {
          this.firedShake = true; G.Engine.shake(11, 0.6);
        }
        (b.sfxAt || []).forEach((s, i) => {
          if (!this.firedSfx[i] && this.beatT > s.t) { this.firedSfx[i] = true; G.Audio.sfx(s.name); }
        });

        /* תנועות */
        const tween = (o) => {
          if (!o || !o.move) return;
          const m = o.move;
          const k = U.clamp((this.beatT - (m.delay || 0)) / m.dur, 0, 1);
          const e = U.easeInOutCubic(k);
          if (m.x != null) o._x = U.lerp(o.x, m.x, e);
          if (m.y != null) o._y = U.lerp(o.y, m.y, e);
        };
        this.actors.forEach(a => {
          tween(a);
          if (a.fade) {
            const k = U.clamp((this.beatT - (a.fade.delay || 0)) / a.fade.dur, 0, 1);
            a.alpha = U.lerp(a.fade.from, a.fade.to, k);
            if (a.alpha < 0.99 && a.alpha > 0.02 && Math.random() < dt * 30) {
              G.Engine.particles.sparkle(a._x, a._y - 40, '#c78aff', 1);
            }
          }
        });
        tween(this.egg);

        /* טקסט מוקלד */
        const line = (b.lines || [])[this.li];
        if (line) {
          const total = line.text.join('\n').length;
          this.typed = Math.min(total, this.typed + dt * 58);
          /* הקראה — פעם אחת לכל שורה */
          if (this.spoken !== this.li) {
            this.spoken = this.li;
            const sp = SPEAKER[line.who];
            const said = (sp ? sp.name + ': ' : '') + line.text.join(' ');
            G.Speech.say(said, G.Speech.voiceFor(line.who));
          }
        }

        /* כפתור הקראה */
        if (G.Input.tap && this.readBtn && U.pointInRect(G.Input.tap.x, G.Input.tap.y, this.readBtn)) {
          G.Speech.toggle();
          G.Audio.sfx('select');
          this.spoken = -1;
          return;
        }

        /* התקדמות */
        if (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap) {
          const total = line ? line.text.join('\n').length : 0;
          if (line && this.typed < total) {
            this.typed = total;
          } else {
            G.Speech.cancel();
            this.li++;
            this.typed = 0;
            G.Audio.sfx('blip');
            if (this.li >= (b.lines || []).length) {
              this.bi++;
              if (this.bi >= this.story.beats.length) { this.finish(); return; }
              this.initBeat();
            }
          }
        }
        if (G.Input.pressed('pause')) { G.Speech.cancel(); this.finish(); }
      },

      finish() {
        if (this.done) return;
        this.done = true;
        G.Speech.cancel();
        G.Save.complete(this.stepIndex);
        G.nextStep(this.stepIndex);
      },

      draw(ctx) {
        const b = this.story.beats[this.bi];
        if (!b) return;
        const t = this.t;
        G.BG.draw(ctx, b.bg, b.camX || 0, 0, t);
        G.BG.groundBlock(ctx, -40, 366, G.W + 80, 220, G.THEMES[b.bg], { outline: false, radius: 0 });

        if (b.dark) {
          ctx.fillStyle = `rgba(8,6,26,${b.dark})`;
          ctx.fillRect(0, 0, G.W, G.H);
        }

        /* שערים */
        (b.portals || []).forEach((p, i) => {
          G.Art.portal(ctx, p.x, p.y, t + i, p);
        });

        /* פריזמת הפרדוקס */
        if (b.prism) {
          let broken = 0;
          if (b.prism.breakAt != null) broken = U.clamp((this.beatT - b.prism.breakAt) * 1.6, 0, 1);
          else if (b.prism.healFrom != null) broken = U.clamp(b.prism.healFrom - this.beatT * 0.35, 0, 1);
          G.Art.prism(ctx, b.prism.x, b.prism.y, t, { scale: b.prism.scale, broken });
        }

        /* רסיסים מרחפים */
        (b.shards || []).forEach((sh, i) => {
          G.Art.shard(ctx, sh.x, sh.y + Math.sin(t * 1.4 + i) * 6, t + i * 0.7, 1);
        });

        /* מועצת הכאוס */
        if (b.council) {
          const which = ['boss', 'tall', 'small'];
          which.forEach((w, i) => {
            G.Art.councilPod(ctx, w, 620 + i * 130, 175 + Math.sin(t * 1.6 + i * 2) * 12, {
              t: t + i, facing: -1, angry: true, scale: 0.9
            });
          });
        }

        /* דמויות */
        this.actors.forEach(a => {
          ctx.save();
          ctx.globalAlpha = a.alpha;
          G.Art.char(ctx, a.id, a._x, a._y, {
            t: t + (a.id.length * 0.3),
            scale: a.scale || 1.15,
            facing: a.facing,
            anim: a.anim || 'idle',
            armUp: a.armUp,
            hammer: a.hammer,
            brow: a.brow,
            look: a.look,
            smile: a.smile
          });
          ctx.restore();
        });

        /* אגמן */
        if (this.egg) {
          G.Art.eggmobile(ctx, this.egg._x, this.egg._y, {
            t, facing: this.egg.facing, angry: this.egg.angry, scale: this.egg.scale || 1
          });
        }

        G.Engine.particles.draw(ctx, 0);

        /* דיאלוג */
        const line = (b.lines || [])[this.li];
        if (line) {
          const sp = SPEAKER[line.who];
          const full = line.text.join('\n');
          const shown = full.slice(0, Math.floor(this.typed));
          const lines = shown.split('\n');
          G.UI.dialog(ctx, {
            speaker: sp ? sp.name : '',
            tagColor: sp ? sp.color : '#ffd447',
            lines,
            more: this.typed >= full.length,
            t
          });
        }

        if (G.Speech.supported) {
          this.readBtn = G.Speech.drawButton(ctx, 44, 40, 22);
          const note = G.Speech.note();
          U.text(ctx, note || 'הקראה', note ? 96 : 44, 76,
            { size: 13, color: note ? '#ffb28a' : 'rgba(255,255,255,.75)' });
        }
        U.text(ctx, 'רווח = הבא · Esc = דלג', G.W - 24, 26,
          { size: 14, align: 'right', color: 'rgba(255,255,255,.6)' });
      }
    });
  };
})(window.G);
