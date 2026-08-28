/* ============================================================
   מצב שני שחקנים — שני ילדים על מקלדת אחת, אחד מול השני
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  /* מקשים לכל שחקן */
  const PADS = [
    { name: 'שחקן 1', color: '#63b4ff',
      chips: [['A D', 'זזים'], ['W', 'קופצים'], ['F', 'מכה']],
      codes: { left: ['KeyA'], right: ['KeyD'], down: ['KeyS'], jump: ['KeyW'], attack: ['KeyF', 'KeyG'] } },
    { name: 'שחקן 2', color: '#ff8ab0',
      chips: [['\u25c0 \u25b6', 'זזים'], ['\u25b2', 'קופצים'], ['.', 'מכה']],
      codes: { left: ['ArrowLeft'], right: ['ArrowRight'], down: ['ArrowDown'], jump: ['ArrowUp'],
               attack: ['Period', 'Slash', 'ShiftRight', 'Numpad0'] } }
  ];

  /* שורת מקשים — כל מקש בתיבה משלו, כדי שעברית ולטינית לא יתערבבו */
  function keyChips(ctx, cx, y, chips) {
    const parts = chips.map(([k, label]) => {
      const kw = Math.max(26, U.measure(ctx, k, 14) + 14);
      const lw = U.measure(ctx, label, 13) + 8;
      return { k, label, kw, lw, w: kw + lw + 10 };
    });
    let total = 0;
    for (const pt of parts) total += pt.w;
    let x = cx - total / 2;
    for (const pt of parts) {
      ctx.save();
      ctx.beginPath(); U.roundRect(ctx, x, y - 11, pt.kw, 22, 6);
      ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke();
      ctx.restore();
      U.text(ctx, pt.k, x + pt.kw / 2, y + 5, { size: 14, color: '#ffffff' });
      U.text(ctx, pt.label, x + pt.kw + 4 + pt.lw / 2, y + 5, { size: 13, color: '#9fb4de' });
      x += pt.w;
    }
  }

  const HEARTS = 3;
  const WINS_NEEDED = 2;      /* הכי טוב מ-3 */
  const GY = 452;             /* קו הקרקע בזירה */

  /* מי משתתף — מי שנפתח, ולפחות ארבע דמויות כדי שיהיה מעניין מיד */
  function rosterFor() {
    const all = Object.keys(G.CHARS);
    const open = all.filter(id => G.Save.unlocked(id));
    const out = open.length ? open.slice() : ['sonic'];
    for (const id of ['sonic', 'tails', 'knuckles', 'amy']) {
      if (out.length >= 4) break;
      if (out.indexOf(id) === -1) out.push(id);
    }
    return all.filter(id => out.indexOf(id) !== -1);
  }

  const ARENAS = [
    { theme: 'greenhill', name: 'גבעות ירוקות' },
    { theme: 'skyzone',   name: 'מרוץ העננים' },
    { theme: 'ice',       name: 'פסגת הקרח' },
    { theme: 'newyoke',   name: 'ניו־יוק סיטי' }
  ];

  function buildArena() {
    const w = new G.World();
    w.bounds.x0 = 0; w.bounds.x1 = G.W;
    const plates = [];
    const box = (x, y, bw, bh, oneWay, radius) => {
      w.box(x, y, bw, bh, oneWay);
      plates.push({ x, y, w: bw, h: bh, radius: radius == null ? 9 : radius, oneWay });
    };
    box(-40, GY, G.W + 80, 200, false, 0);            /* רצפה */
    box(-40, -260, 40, 820, false, 0);                /* קירות */
    box(G.W, -260, 40, 820, false, 0);
    box(96, GY - 118, 190, 22, true);                 /* מדפים סימטריים */
    box(G.W - 286, GY - 118, 190, 22, true);
    box(G.W / 2 - 130, GY - 216, 260, 22, true);
    return { world: w, plates };
  }

  G.Engine_addVersus = function () {
    G.Engine.add('versus', {
      canPause: true,
      needsTouch: false,

      enter() {
        this.stage = 'pick';
        this.t = 0;
        this.sel = [0, 0];
        this.locked = [false, false];
        this.arena = ARENAS[Math.floor(Math.random() * ARENAS.length)];
        this.wins = [0, 0];
        this.round = 1;
        this.list = rosterFor();
        this.sel[1] = Math.min(1, this.list.length - 1);
        this.pads = PADS.map(d => G.Input.makePad(d.codes));
        G.Audio.music('menu');
        this.msg = null;
      },

      /* ---------- הקמת סיבוב ---------- */
      startRound() {
        const a = buildArena();
        this.world = a.world;
        this.plates = a.plates;
        this.players = [0, 1].map(i => {
          const id = this.list[this.sel[i]];
          const c = G.CHARS[id];
          const pl = new G.Player(this.world, i ? G.W - 190 : 190, GY - 40, {
            canRoll: true, charId: id, ability: c.ability, attack: c.attack,
            findTarget: () => {
              const o = this.players[1 - i];
              return o ? { x: o.x, y: o.y } : null;
            }
          });
          pl.facing = i ? -1 : 1;
          pl.controlLock = 1.6;
          return pl;
        });
        this.hearts = [HEARTS, HEARTS];
        this.rings = [];
        this.ringT = 1.6;
        this.count = 2.6;
        this.over = 0;
        this.winner = -1;
        this.stage = 'fight';
        this.camX = G.W / 2; this.camY = G.H / 2;
        G.Audio.music('boss');
      },

      /* ---------- עדכון ---------- */
      update(dt) {
        this.t += dt;
        if (this.stage === 'pick') return this.updatePick();
        if (this.stage === 'roundEnd' || this.stage === 'matchEnd') {
          this.over += dt;
          if (this.over > 1.0 && this.anyConfirm()) {
            if (this.stage === 'matchEnd') { G.Engine.go('title'); return; }
            this.round++; this.startRound();
          }
          return;
        }
        if (this.count > 0) {
          const prev = Math.ceil(this.count);
          this.count -= dt;
          if (Math.ceil(this.count) !== prev) G.Audio.sfx('move');
          if (this.count <= 0) {
            for (const p of this.players) p.controlLock = 0;
            G.Audio.sfx('select');
          }
        }
        for (let i = 0; i < 2; i++) this.players[i].update(dt, this.count > 0 ? null : this.pads[i]);
        this.spawnRings(dt);
        this.collide(dt);
        if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
      },

      updatePick() {
        for (let i = 0; i < 2; i++) {
          const pad = this.pads[i];
          if (this.locked[i]) {
            if (pad.pressed('down')) { this.locked[i] = false; G.Audio.sfx('move'); }
            continue;
          }
          if (pad.pressed('left')) { this.sel[i] = (this.sel[i] + this.list.length - 1) % this.list.length; G.Audio.sfx('move'); }
          if (pad.pressed('right')) { this.sel[i] = (this.sel[i] + 1) % this.list.length; G.Audio.sfx('move'); }
          if (pad.jumpPressed() || pad.attackPressed()) { this.locked[i] = true; G.Audio.sfx('select'); }
        }
        if (this.locked[0] && this.locked[1]) this.startRound();
        if (G.Input.pressed('pause')) G.Engine.go('title');
      },

      anyConfirm() {
        return this.pads.some(p => p.jumpPressed() || p.attackPressed()) || G.Input.confirmPressed();
      },

      spawnRings(dt) {
        this.ringT -= dt;
        if (this.ringT <= 0 && this.rings.length < 4) {
          this.ringT = U.rand(2.4, 4.2);
          this.rings.push({ x: U.rand(140, G.W - 140), y: U.rand(GY - 250, GY - 70), t: 0 });
        }
        for (let i = this.rings.length - 1; i >= 0; i--) {
          const r = this.rings[i];
          r.t += dt;
          for (let k = 0; k < 2; k++) {
            const p = this.players[k];
            if (Math.hypot(p.x - r.x, (p.y - 24) - r.y) > 34) continue;
            this.rings.splice(i, 1);
            G.Audio.sfx('ring');
            p.rings++;
            if (p.rings >= 3) {
              p.rings = 0;
              if (this.hearts[k] < HEARTS) {
                this.hearts[k]++;
                this.say('לב חדש ל' + PADS[k].name + '!', 1.6, PADS[k].color);
                G.Engine.particles.burst(p.x, p.y - 30, 16, {
                  kind: 'star', color: ['#ff6a8a', '#ffd447', '#ffffff'], speedMax: 220, lifeMax: 0.7
                });
              }
            }
            break;
          }
        }
      },

      say(text, dur, color) { this.msg = { text, t: dur || 2, color }; },

      collide() {
        if (this.count > 0) return;
        for (let a = 0; a < 2; a++) {
          const A = this.players[a], B = this.players[1 - a];
          if (B.invuln > 0) continue;
          const bBox = { x: B.x - 15, y: B.y - 46, w: 30, h: 46 };

          /* מכה */
          const ab = A.attackBox();
          let hit = 0;
          if (ab && U.aabb(ab, bBox) && A.atkHit && A.atkHit.indexOf(B) === -1) {
            A.atkHit.push(B);
            hit = A.attackPower();
          }
          /* קליע */
          if (!hit) {
            for (const sh of A.shots) {
              const sb = { x: sh.x - 13, y: sh.y - 13, w: 26, h: 26 };
              if (U.aabb(sb, bBox) && sh.hit.indexOf(B) === -1) { sh.hit.push(B); hit = sh.power; sh.life = 0; break; }
            }
          }
          /* קפיצה על הראש */
          if (!hit && A.vy > 90 && U.aabb({ x: A.x - 14, y: A.y - 12, w: 28, h: 20 }, bBox) &&
              A.y - 12 <= B.y - 30) {
            hit = 1; A.vy = -540; A.noCut = true;
          }
          if (hit) this.strike(1 - a, hit, A);
        }
      },

      strike(who, power, from) {
        const B = this.players[who];
        this.hearts[who] = Math.max(0, this.hearts[who] - 1);
        B.invuln = 1.3;
        B.hurtT = 0.4;
        B.state = 'hurt';
        const dir = B.x >= from.x ? 1 : -1;
        B.vx = dir * (from.attackKnock ? from.attackKnock() : 240);
        B.vy = -300;
        B.rings = 0;
        G.Audio.sfx('hit');
        G.Engine.freeze(0.07);
        G.Engine.shake(7, 0.28);
        G.Engine.particles.burst(B.x, B.y - 26, 16, {
          kind: 'star', color: ['#ffd447', '#ff6a4a', '#ffffff'], speedMax: 280, lifeMax: 0.7
        });
        if (this.hearts[who] <= 0) this.endRound(1 - who);
      },

      endRound(winner) {
        this.wins[winner]++;
        this.winner = winner;
        this.over = 0;
        this.players[winner].state = 'win';
        this.players[winner].winT = 1;
        G.Audio.sfx('win');
        this.stage = this.wins[winner] >= WINS_NEEDED ? 'matchEnd' : 'roundEnd';
        G.Audio.music(this.stage === 'matchEnd' ? 'win' : 'boss');
      },

      /* ---------- ציור ---------- */
      draw(ctx) {
        const t = this.t;
        if (this.stage === 'pick') return this.drawPick(ctx, t);

        const th = G.THEMES[this.arena.theme];
        G.BG.draw(ctx, this.arena.theme, 0, 0, t);

        for (const pl of this.plates) {
          if (pl.y > G.H + 40 || pl.x > G.W || pl.x + pl.w < 0) continue;
          G.BG.groundBlock(ctx, pl.x, pl.y, pl.w, pl.h, th,
            { top: true, radius: pl.radius, outline: pl.radius > 0 });
        }

        for (const r of this.rings) G.Art.ring(ctx, r.x, r.y, t);

        G.Engine.particles.draw(ctx, 1);
        for (let i = 0; i < 2; i++) this.players[i].draw(ctx, t);
        G.Engine.particles.draw(ctx, 0);

        G.BG.ambientLight(ctx, this.arena.theme, { vignette: true });

        this.drawHud(ctx, t);

        if (this.count > 0) {
          const n = Math.ceil(this.count);
          const frac = this.count - Math.floor(this.count);
          ctx.save();
          ctx.translate(G.W / 2, G.H / 2 - 30);
          const s = 1 + (1 - frac) * 0.7;
          ctx.scale(s, s);
          ctx.globalAlpha = Math.min(1, frac * 2.2);
          U.text(ctx, n > 0 ? String(n) : 'קדימה!', 0, 0,
            { size: 96, color: '#ffd447', outline: 12, outlineColor: '#7a3a00' });
          ctx.restore();
        }

        if (this.msg) {
          ctx.save(); ctx.globalAlpha = Math.min(1, this.msg.t * 2.2);
          G.UI.pill(ctx, G.W / 2, 96, this.msg.text, 'rgba(10,18,44,.82)', this.msg.color, 19);
          ctx.restore();
        }

        if (this.stage === 'roundEnd' || this.stage === 'matchEnd') this.drawResult(ctx, t);
      },

      drawHud(ctx, t) {
        for (let i = 0; i < 2; i++) {
          const id = this.list[this.sel[i]];
          const c = G.CHARS[id];
          const right = i === 1;
          const PW = 228;
          const px = right ? G.W - 26 - PW : 26;     /* פינה שמאלית של הלוח */
          ctx.save();
          ctx.beginPath();
          U.roundRect(ctx, px, 18, PW, 58, 14);
          ctx.fillStyle = 'rgba(8,14,36,.78)'; ctx.fill();
          ctx.lineWidth = 2.5; ctx.strokeStyle = U.rgba(PADS[i].color, 0.75); ctx.stroke();
          ctx.restore();

          /* דיוקן בקצה החיצוני, טקסט פנימה */
          const portX = right ? px + PW - 34 : px + 34;
          const textX = right ? px + PW - 68 : px + 68;
          G.Art.char(ctx, id, portX, 68, { t, scale: 0.44, facing: right ? -1 : 1, anim: 'idle', shadow: false });
          U.text(ctx, c.name, textX, 40, { size: 15, color: '#fff', align: right ? 'right' : 'left' });
          /* לבבות */
          for (let h = 0; h < HEARTS; h++) {
            const hx = right ? textX - 11 - h * 26 : textX + 11 + h * 26;
            heart(ctx, hx, 60, 10, h < this.hearts[i], PADS[i].color);
          }
          /* התקדמות לטבעת־לב */
          const pr = (this.players[i].rings % 3) / 3;
          G.UI.bar(ctx, right ? textX - 82 : textX, 70, 82, 5, pr, '#ffd447', '#ffe36a');
        }
        /* ניצחונות בסיבובים */
        U.text(ctx, 'סיבוב ' + this.round, G.W / 2, 30, { size: 17, color: '#ffe6a8' });
        for (let i = 0; i < 2; i++) {
          for (let k = 0; k < WINS_NEEDED; k++) {
            const cx = G.W / 2 + (i ? 26 + k * 18 : -26 - k * 18);
            ctx.beginPath(); ctx.arc(cx, 52, 6, 0, 6.2832);
            ctx.fillStyle = k < this.wins[i] ? PADS[i].color : 'rgba(255,255,255,.22)';
            ctx.fill();
          }
        }
      },

      drawResult(ctx, t) {
        const k = U.clamp(this.over * 1.6, 0, 1);
        ctx.save();
        ctx.globalAlpha = k * 0.62; ctx.fillStyle = '#060a20';
        ctx.fillRect(0, 0, G.W, G.H);
        ctx.restore();
        G.UI.confetti(ctx, this.over, k);
        ctx.save(); ctx.globalAlpha = k;
        const w = this.winner;
        const title = this.stage === 'matchEnd'
          ? PADS[w].name + ' ניצח!'
          : PADS[w].name + ' לקח את הסיבוב';
        U.text(ctx, title, G.W / 2, 190, { size: 44, color: PADS[w].color, outline: 10, outlineColor: '#1a1030' });
        G.Art.char(ctx, this.list[this.sel[w]], G.W / 2, 340, {
          t, scale: 1.5, facing: w ? -1 : 1, anim: 'idle', armUp: true, smile: 'big'
        });
        if (this.over > 1.0) {
          U.text(ctx, this.stage === 'matchEnd' ? 'לחצו קפיצה לחזור לתפריט' : 'לחצו קפיצה לסיבוב הבא',
            G.W / 2, 420, { size: 19, color: '#dbe6ff' });
        }
        ctx.restore();
      },

      /* ---------- בחירת דמויות ---------- */
      drawPick(ctx, t) {
        G.BG.draw(ctx, this.arena.theme, 0, 0, t);
        ctx.save(); ctx.fillStyle = 'rgba(6,10,28,.62)'; ctx.fillRect(0, 0, G.W, G.H); ctx.restore();
        U.text(ctx, 'משחק שניים', G.W / 2, 52, { size: 40, color: '#ffd447', outline: 10, outlineColor: '#7a3a00' });
        U.text(ctx, 'זירה: ' + this.arena.name, G.W / 2, 82, { size: 15, color: '#bcd0ff' });

        for (let i = 0; i < 2; i++) {
          const cx = i ? G.W * 0.74 : G.W * 0.26;
          const id = this.list[this.sel[i]];
          const c = G.CHARS[id];
          ctx.save();
          ctx.beginPath(); U.roundRect(ctx, cx - 190, 106, 380, 348, 22);
          ctx.fillStyle = 'rgba(10,16,42,.78)'; ctx.fill();
          ctx.lineWidth = this.locked[i] ? 5 : 2.5;
          ctx.strokeStyle = this.locked[i] ? PADS[i].color : 'rgba(255,255,255,.28)';
          ctx.stroke();
          ctx.restore();

          U.text(ctx, PADS[i].name, cx, 138, { size: 22, color: PADS[i].color });
          G.Art.char(ctx, id, cx, 316, {
            t, scale: 1.6, facing: i ? -1 : 1, anim: 'idle',
            armUp: this.locked[i], smile: this.locked[i] ? 'big' : null
          });
          U.text(ctx, c.name, cx, 356, { size: 26, color: '#fff' });
          U.text(ctx, 'מכה: ' + (c.attackName || '—'), cx, 384, { size: 16, color: '#ffd447' });
          keyChips(ctx, cx, 408, PADS[i].chips);
          U.text(ctx, this.locked[i] ? 'מוכן! (▼ לשנות)' : 'חיצים לבחירה · קפיצה לאישור',
            cx, 438, { size: 14, color: this.locked[i] ? '#8effc0' : '#dbe6ff' });

          /* חצים */
          for (const s of [-1, 1]) {
            ctx.save();
            ctx.globalAlpha = this.locked[i] ? 0.2 : 0.75 + Math.sin(t * 5) * 0.2;
            G.Art.arrow(ctx, cx + s * 158, 300, t, s > 0 ? 0 : Math.PI, '#ffd447');
            ctx.restore();
          }
        }
        if (G.Input.usedTouch && !G.Input.usedKeys) {
          U.text(ctx, 'למצב שניים צריך מקלדת', G.W / 2, 474, { size: 16, color: '#ffd447' });
        }
        U.text(ctx, 'Esc — חזרה לתפריט', G.W / 2, 500, { size: 14, color: '#9fb4de' });
      }
    });
  };

  function heart(ctx, x, y, r, full, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.75);
    ctx.bezierCurveTo(-r * 1.5, -r * 0.3, -r * 0.55, -r * 1.25, 0, -r * 0.45);
    ctx.bezierCurveTo(r * 0.55, -r * 1.25, r * 1.5, -r * 0.3, 0, r * 0.75);
    ctx.closePath();
    ctx.fillStyle = full ? color : 'rgba(255,255,255,.16)';
    ctx.fill();
    ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(10,14,34,.7)'; ctx.stroke();
    ctx.restore();
  }
})(window.G);
