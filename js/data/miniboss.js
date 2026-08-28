/* ============================================================
   מיני־בוסים — רובוט ענק אחד בכל עולם
   כל אחד עם צורה משלו ודפוס תקיפה משלו, אבל כולם:
   3 פגיעות, אפשר לקפוץ עליהם או להכות אותם,
   ואף פעם לא חוסמים את המשחק — אחרי 35 שניות הם מתעייפים.
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const DEFS = {
    /* גבעות ירוקות — מוטובאג ענק שמסתער */
    motoking: {
      name: 'מוטו־מלך', hp: 3, w: 104, h: 76, pattern: 'charge',
      body: '#e0483c', dark: '#a82f26', trim: '#ffd447',
      cruise: 150, dash: 470, restT: 1.0, cycleT: 2.6
    },
    /* מפעל אגמן — פטיש מכני שמוחץ */
    crusher: {
      name: 'פטיש הענק', hp: 3, w: 96, h: 92, pattern: 'slam',
      body: '#8a93ad', dark: '#5a6480', trim: '#ffb04a',
      cycleT: 2.5, dropT: 0.22, holdT: 1.05, shock: 190
    },
    /* יער הלחש — עכביש שיורד על חוט */
    spider: {
      name: 'עכביש היער', hp: 3, w: 86, h: 72, pattern: 'dive',
      body: '#6a4fa8', dark: '#43307a', trim: '#a8e05a',
      cycleT: 1.9, holdT: 0.9, drift: 160
    },
    /* פסגת הקרח — כדור שלג מתגלגל */
    snowball: {
      name: 'כדור השלג', hp: 3, w: 96, h: 96, pattern: 'charge',
      body: '#e8f4ff', dark: '#a8c8e8', trim: '#63c8ff',
      cruise: 210, dash: 430, restT: 0.85, cycleT: 2.2, shrink: true
    },
    /* הר האש — לוע שיורק אש */
    magma: {
      name: 'לוע האש', hp: 3, w: 108, h: 88, pattern: 'spit',
      body: '#d8542e', dark: '#8f2f16', trim: '#ffd447',
      cycleT: 2.0, volley: 3, openT: 0.9
    },
    /* ניו־יוק — רחפן ניאון עם קרן */
    drone: {
      name: 'רחפן הניאון', hp: 3, w: 100, h: 66, pattern: 'beam',
      body: '#3f4a63', dark: '#232b3d', trim: '#ff5ad4',
      cycleT: 2.4, warnT: 0.85, fireT: 0.5, coolT: 1.6, drift: 190
    },
    /* מבוך הג׳ונגל — צמח טורף */
    flytrap: {
      name: 'צמח טורף', hp: 3, w: 96, h: 104, pattern: 'lunge',
      body: '#4f9e3a', dark: '#2f6b22', trim: '#ff8ab0',
      cycleT: 2.1, dropT: 0.20, holdT: 0.8, reach: 190
    }
  };

  const MERCY = 35;      /* אחרי כמה שניות הבוס מתעייף מעצמו */
  const IFRAME = 0.85;   /* חסינות אחרי פגיעה */
  /* המצבים שבהם הבוס "מסומם" — אז הוא לא פוגע במגע, רק סופג.
     זה הכלל שמלמד את הילד: כשהוא נעצר, רצים אליו ומכים. */
  const SAFE = { rest: 1, stuck: 1, low: 1, cool: 1, open: 1 };

  const MB = G.MiniBoss = {
    DEFS: DEFS,

    make(type, x, y, opt) {
      const d = DEFS[type] || DEFS.motoking;
      opt = opt || {};
      return {
        type, def: d, x, y, hx: x, hy: y,
        gx0: opt.gx0 == null ? x - 420 : opt.gx0,
        gx1: opt.gx1 == null ? x + 260 : opt.gx1,
        groundY: opt.groundY == null ? y : opt.groundY,
        hp: d.hp, maxHp: d.hp,
        t: 0, phase: 0, fight: 0, dir: -1,
        hurtT: 0, dead: false, dieT: 0, active: false, intro: 0,
        scale: 1, haz: [], shots: 0
      };
    },

    /* קופסת הגוף — פוגעת במגע ואפשר לקפוץ עליה */
    box(m) {
      const d = m.def, w = d.w * m.scale, h = d.h * m.scale;
      return { x: m.x - w / 2, y: m.y - h, w, h };
    },

    /* ---------------- עדכון ---------------- */
    update(m, dt, play) {
      const p = play.player;
      if (m.dead) {
        m.dieT += dt;
        for (const z of m.haz) z.life = 0;
        m.haz.length = 0;
        return;
      }
      if (!m.active) {
        if (p.x > m.gx0 + 40) {
          m.active = true; m.intro = 1.4;
          play.say(m.def.name + '!', 2.0, '#ff9a8a', 300);
          G.Audio.music('boss');
          G.Engine.shake(6, 0.35);
        }
        return;
      }

      m.t += dt;
      m.fight += dt;
      if (m.intro > 0) { m.intro -= dt; return; }
      if (m.hurtT > 0) m.hurtT -= dt;

      /* עזרה קטנה למי שעדיין לא הבין איך תוקפים */
      if (m.fight > 12 && !m.hinted) {
        m.hinted = true;
        const how = G.Input.usedTouch && !G.Input.usedKeys ? 'תקוף' : 'X';
        play.say('לחצו ' + how + ' כדי להכות! אפשר גם לקפוץ עליו', 3.4, '#ffd447', 300);
      }
      /* חוק רחמים — אף ילד לא נתקע כאן */
      if (m.fight > MERCY) { MB.defeat(m, play, true); return; }

      MB.pattern(m, dt, play);
      MB.updateHazards(m, dt, play);
      MB.collide(m, play);
    },

    pattern(m, dt, play) {
      const d = m.def, p = play.player;
      const lo = m.gx0 + 80, hi = m.gx1 - 80;

      if (d.pattern === 'charge') {
        /* שיוט, עצירה קצרה, ואז הסתערות */
        const cyc = m.t % (d.cycleT + d.restT + 1.1);
        if (cyc < d.cycleT) {
          m.x += m.dir * d.cruise * dt;
          m.state = 'cruise';
        } else if (cyc < d.cycleT + d.restT) {
          m.state = 'rest';                       /* מסומן — עכשיו תוקפים אותו */
          m.dir = p.x > m.x ? 1 : -1;
        } else {
          m.x += m.dir * d.dash * dt;
          m.state = 'dash';
          if (Math.random() < dt * 22) {
            G.Engine.particles.dust(m.x - m.dir * 34, m.y, -m.dir);
          }
        }
        if (m.x < lo) { m.x = lo; m.dir = 1; }
        if (m.x > hi) { m.x = hi; m.dir = -1; }
        m.y = m.groundY;

      } else if (d.pattern === 'slam' || d.pattern === 'lunge') {
        const total = d.cycleT + d.dropT + d.holdT + 0.5;
        const cyc = m.t % total;
        const up = d.pattern === 'slam';
        if (cyc < d.cycleT) {
          m.state = 'track';
          const tx = U.clamp(p.x, lo, hi);
          m.x = U.approach(m.x, tx, 150 * dt);
          m.y = up ? U.approach(m.y, m.hy, 260 * dt) : m.groundY;
          m.ext = up ? 0 : U.approach(m.ext || 0, 0, 500 * dt);
        } else if (cyc < d.cycleT + d.dropT) {
          m.state = 'strike';
          if (up) m.y = U.approach(m.y, m.groundY, 2100 * dt);
          else { m.dir = p.x > m.x ? 1 : -1; m.ext = U.approach(m.ext || 0, d.reach, 1500 * dt); }
        } else if (cyc < d.cycleT + d.dropT + d.holdT) {
          if (m.state !== 'stuck') {
            m.state = 'stuck';
            G.Engine.shake(8, 0.3);
            G.Audio.sfx('land');
            if (up && d.shock) {
              for (const s of [-1, 1]) {
                m.haz.push({ kind: 'shock', x: m.x, y: m.groundY, vx: s * 300, vy: 0, r: 20, life: 0.75 });
              }
            }
          }
        } else {
          m.state = 'lift';
          if (up) m.y = U.approach(m.y, m.hy, 300 * dt);
          else m.ext = U.approach(m.ext || 0, 0, 380 * dt);
        }

      } else if (d.pattern === 'dive') {
        /* נע למעלה, צונח על השחקן, נשאר למטה רגע (חלון הפגיעה) ומטפס */
        const total = d.cycleT + 0.26 + d.holdT + 0.7;
        const cyc = m.t % total;
        if (cyc < d.cycleT) {
          m.state = 'hang';
          const tx = U.clamp(p.x, lo, hi);
          m.x = U.approach(m.x, tx, d.drift * dt);
          m.y = U.approach(m.y, m.hy, 260 * dt);
        } else if (cyc < d.cycleT + 0.26) {
          m.state = 'drop';
          m.y = U.approach(m.y, m.groundY, 1900 * dt);
        } else if (cyc < d.cycleT + 0.26 + d.holdT) {
          if (m.state !== 'low') {
            m.state = 'low';
            G.Engine.shake(6, 0.22);
            G.Audio.sfx('land');
            G.Engine.particles.burst(m.x, m.groundY, 10, {
              kind: 'puff', color: 'rgba(255,255,255,.5)', speedMax: 160, lifeMax: 0.4,
              g: 160, angle: -Math.PI / 2, spread: 1.4
            });
          }
          m.y = m.groundY;
        } else {
          m.state = 'climb';
          m.y = U.approach(m.y, m.hy, 300 * dt);
        }

      } else if (d.pattern === 'spit') {
        const total = d.cycleT + d.openT;
        const cyc = m.t % total;
        m.y = m.groundY;
        if (cyc < d.cycleT) {
          m.state = 'closed';
          m.shots = 0;
        } else {
          m.state = 'open';                        /* פתוח = פגיע */
          const step = d.openT / d.volley;
          const want = Math.min(d.volley, Math.floor((cyc - d.cycleT) / step) + 1);
          while (m.shots < want) {
            const k = m.shots / Math.max(1, d.volley - 1);
            const dirTo = p.x > m.x ? 1 : -1;
            m.haz.push({
              kind: 'fire', x: m.x + dirTo * 26, y: m.y - d.h * 0.72,
              vx: dirTo * (200 + k * 190), vy: -420 - k * 90, r: 14, life: 3.2, g: 900
            });
            G.Audio.sfx('pop');
            m.shots++;
          }
        }

      } else if (d.pattern === 'beam') {
        const total = d.cycleT + d.warnT + d.fireT + d.coolT;
        const cyc = m.t % total;
        if (cyc < d.cycleT) {
          m.state = 'hover';
          const tx = U.clamp(p.x, lo, hi);
          m.x = U.approach(m.x, tx, d.drift * dt);
          m.aimX = m.x;
          m.y = U.approach(m.y, m.hy + Math.sin(m.t * 1.7) * 14, 240 * dt);
        } else if (cyc < d.cycleT + d.warnT) {
          m.state = 'warn';                        /* קו אזהרה אדום */
        } else if (cyc < d.cycleT + d.warnT + d.fireT) {
          if (m.state !== 'fire') {
            m.state = 'fire';
            G.Audio.sfx('boost');
            G.Engine.shake(5, 0.2);
            m.haz.push({ kind: 'beam', x: m.aimX, y: m.y, r: 20, life: d.fireT });
          }
        } else {
          /* התחמם — צונח נמוך ואפשר להגיע אליו בקפיצה */
          m.state = 'cool';
          m.y = U.approach(m.y, m.groundY - 34, 520 * dt);
          if (Math.random() < dt * 16) {
            G.Engine.particles.spawn({
              kind: 'puff', x: m.x + U.rand(-24, 24), y: m.y - 30,
              vx: U.rand(-30, 30), vy: U.rand(-60, -10), g: -40, life: 0.6,
              size: U.rand(4, 9), color: 'rgba(240,240,255,.55)'
            });
          }
        }
      }
    },

    updateHazards(m, dt, play) {
      const p = play.player;
      for (let i = m.haz.length - 1; i >= 0; i--) {
        const z = m.haz[i];
        z.life -= dt;
        if (z.kind === 'fire') {
          z.vy += (z.g || 900) * dt;
          z.x += z.vx * dt; z.y += z.vy * dt;
          if (z.y > m.groundY + 8) {
            G.Engine.particles.burst(z.x, m.groundY, 8, {
              kind: 'puff', color: ['#ffb04a', '#ff6a4a'], speedMax: 150, lifeMax: 0.4,
              g: 200, angle: -Math.PI / 2, spread: 1.1
            });
            z.life = 0;
          }
        } else if (z.kind === 'shock') {
          z.x += z.vx * dt;
          z.r += 26 * dt;
        } else if (z.kind === 'beam') {
          z.y = m.y;
        }
        if (z.life <= 0) { m.haz.splice(i, 1); continue; }

        /* פגיעה בשחקן */
        let hb = null;
        if (z.kind === 'fire') hb = { x: z.x - z.r, y: z.y - z.r, w: z.r * 2, h: z.r * 2 };
        else if (z.kind === 'shock') hb = { x: z.x - 22, y: m.groundY - 34, w: 44, h: 34 };
        else if (z.kind === 'beam') hb = { x: z.x - 26, y: z.y, w: 52, h: 900 };
        if (hb && U.aabb(p.box, hb)) play.damage(z.x);
      }
    },

    collide(m, play) {
      const p = play.player;
      const box = MB.box(m);

      /* מכה או קליע */
      const pw = play.attackHits(box, m);
      if (pw && m.hurtT <= 0) { MB.hit(m, pw, play, p.x); return; }

      if (!U.aabb(p.box, box)) return;
      const stomping = (p.vy > 60 && p.y - 12 <= box.y + box.h * 0.45) || p.state === 'roll';
      if (stomping) {
        if (m.hurtT <= 0) MB.hit(m, 1, play, p.x);
        p.vy = -560; p.noCut = true;
      } else if (!SAFE[m.state]) {
        play.damage(m.x);
      }
    },

    hit(m, power, play, fromX) {
      m.hp -= power;
      m.hurtT = IFRAME;
      if (m.def.shrink) m.scale = Math.max(0.55, m.scale - 0.16);
      G.Audio.sfx('hit');
      G.Engine.freeze(0.06);
      G.Engine.shake(7, 0.25);
      const box = MB.box(m);
      G.Engine.particles.burst(m.x, box.y + box.h * 0.4, 14, {
        kind: 'square', color: ['#ffd447', '#ff6a4a', '#ffffff'], speedMax: 250, lifeMax: 0.6
      });
      m.dir = fromX > m.x ? -1 : 1;
      if (m.hp <= 0) MB.defeat(m, play, false);
      else G.Engine.particles.popup(m.x, box.y - 10, m.hp + '', '#ffd447');
    },

    defeat(m, play, tired) {
      m.dead = true; m.dieT = 0; m.haz.length = 0;
      const box = MB.box(m);
      G.Audio.sfx('win');
      G.Engine.shake(11, 0.6);
      G.Engine.freeze(0.1);
      for (let i = 0; i < 3; i++) {
        G.Engine.particles.burst(m.x + U.rand(-30, 30), box.y + U.rand(10, box.h), 22, {
          kind: 'square', color: ['#ffd447', '#ff6a4a', '#ffffff', '#8ef0ff'],
          speedMax: 330, lifeMax: 1.1
        });
      }
      G.Engine.particles.popup(m.x, box.y - 16, tired ? 'הוא התעייף!' : '+1000', '#ffd447');
      play.say(tired ? 'הרובוט התעייף והדרך נפתחה!' : 'ניצחת את ' + m.def.name + '!', 2.6, '#8effc0', 300);
      if (!tired) play.score = (play.score || 0) + 1000;
      /* מטר טבעות כפרס */
      for (let i = 0; i < 10; i++) {
        play.L.rings.push({ x: m.x + (i - 4.5) * 30, y: box.y - 40, got: false });
      }
    },

    /* ---------------- ציור ---------------- */
    draw(ctx, m, t) {
      const d = m.def;
      if (m.dead && m.dieT > 0.8) return;
      if (!m.active) return;

      /* מחסומי אנרגיה בזמן הקרב */
      if (!m.dead) MB.drawGates(ctx, m, t);

      for (const z of m.haz) MB.drawHazard(ctx, z, m, t);

      ctx.save();
      ctx.translate(m.x, m.y);
      if (m.dead) {
        ctx.globalAlpha = Math.max(0, 1 - m.dieT / 0.8);
        ctx.translate(U.rand(-4, 4), U.rand(-4, 4));
      }
      ctx.scale(m.scale, m.scale);
      if (m.intro > 0) {
        const k = 1 - m.intro / 1.4;
        ctx.scale(1, 0.8 + U.easeOutBack(Math.min(1, k * 1.6)) * 0.2);
      }
      if (m.hurtT > 0 && Math.floor(m.hurtT * 26) % 2 === 0) ctx.globalAlpha *= 0.45;

      /* הילה כשהוא מסומם — סימן ברור שעכשיו תוקפים */
      if (!m.dead && SAFE[m.state]) {
        const cy = -d.h * 0.45, r = Math.max(d.w, d.h) * 0.85;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.42 + Math.sin(t * 9) * 0.16;
        const g = ctx.createRadialGradient(0, cy, r * 0.3, 0, cy, r);
        g.addColorStop(0, 'rgba(255,240,170,.9)');
        g.addColorStop(0.6, 'rgba(255,205,70,.45)');
        g.addColorStop(1, 'rgba(255,190,40,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, cy, r, 0, 6.2832); ctx.fill();
        ctx.restore();
        /* כוכבי סחרחורת — הסימן הברור שעכשיו תוקפים */
        ctx.save();
        ctx.globalAlpha = 0.95;
        for (let i = 0; i < 3; i++) {
          const a2 = t * 3.4 + i * 2.094;
          U.star(ctx, Math.cos(a2) * d.w * 0.46, -d.h - 16 + Math.sin(a2) * 7, 5, 8, 3.6);
          ctx.fillStyle = '#ffd447'; ctx.fill();
          ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(120,70,0,.7)'; ctx.stroke();
        }
        ctx.restore();
      }

      SHAPES[m.type](ctx, m, d, t);
      ctx.restore();

      /* פס חיים מעל הראש */
      if (!m.dead && m.intro <= 0) {
        const box = MB.box(m);
        const bw = 92, bx = m.x - bw / 2, by = box.y - 44;
        ctx.save();
        ctx.beginPath(); U.roundRect(ctx, bx - 5, by - 5, bw + 10, 20, 10);
        ctx.fillStyle = 'rgba(8,12,30,.88)'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.stroke();
        for (let i = 0; i < m.maxHp; i++) {
          const w = (bw - (m.maxHp - 1) * 4) / m.maxHp;
          ctx.beginPath(); U.roundRect(ctx, bx + i * (w + 4), by, w, 10, 5);
          if (i < m.hp) {
            const g = ctx.createLinearGradient(0, by, 0, by + 10);
            g.addColorStop(0, '#ff9a7a'); g.addColorStop(1, '#e03a2a');
            ctx.fillStyle = g;
          } else {
            ctx.fillStyle = 'rgba(255,255,255,.16)';
          }
          ctx.fill();
        }
        ctx.restore();
      }
    },

    drawGates(ctx, m, t) {
      const top = m.groundY - 430;
      ctx.save();
      for (const gx of [m.gx0, m.gx1]) {
        /* וילון אנרגיה רך */
        const g = ctx.createLinearGradient(gx - 18, 0, gx + 18, 0);
        g.addColorStop(0, 'rgba(120,220,255,0)');
        g.addColorStop(0.5, 'rgba(150,240,255,.30)');
        g.addColorStop(1, 'rgba(120,220,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(gx - 18, top, 36, m.groundY - top);
        /* ליבה בוהקת */
        ctx.globalAlpha = 0.55 + Math.sin(t * 7 + gx * 0.01) * 0.2;
        const c = ctx.createLinearGradient(gx - 4, 0, gx + 4, 0);
        c.addColorStop(0, 'rgba(200,250,255,0)');
        c.addColorStop(0.5, 'rgba(235,253,255,.95)');
        c.addColorStop(1, 'rgba(200,250,255,0)');
        ctx.fillStyle = c;
        ctx.fillRect(gx - 4, top, 8, m.groundY - top);
        /* חצים שעולים */
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = 'rgba(215,250,255,.9)';
        ctx.lineWidth = 2.6; ctx.lineJoin = 'round';
        const off = (t * 90) % 46;
        for (let y = m.groundY - off; y > top; y -= 46) {
          ctx.beginPath();
          ctx.moveTo(gx - 9, y); ctx.lineTo(gx, y - 11); ctx.lineTo(gx + 9, y);
          ctx.stroke();
        }
        /* זוהר בבסיס */
        ctx.globalAlpha = 1;
        const bg = ctx.createRadialGradient(gx, m.groundY, 2, gx, m.groundY, 46);
        bg.addColorStop(0, 'rgba(180,245,255,.55)');
        bg.addColorStop(1, 'rgba(150,235,255,0)');
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.ellipse(gx, m.groundY, 46, 15, 0, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
    },

    drawHazard(ctx, z, m, t) {
      ctx.save();
      if (z.kind === 'fire') {
        const r = z.r;
        const g = ctx.createRadialGradient(z.x, z.y, 2, z.x, z.y, r * 1.7);
        g.addColorStop(0, 'rgba(255,240,180,.95)');
        g.addColorStop(0.45, 'rgba(255,150,60,.85)');
        g.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(z.x, z.y, r * 1.7, 0, 6.2832); ctx.fill();
        ctx.beginPath(); ctx.arc(z.x, z.y, r * 0.55, 0, 6.2832);
        ctx.fillStyle = '#fff6d8'; ctx.fill();
      } else if (z.kind === 'shock') {
        ctx.globalAlpha = U.clamp(z.life * 1.6, 0, 1);
        ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(z.x - 16, m.groundY - 4);
        ctx.lineTo(z.x, m.groundY - 26 - Math.sin(z.life * 20) * 6);
        ctx.lineTo(z.x + 16, m.groundY - 4);
        ctx.stroke();
      } else if (z.kind === 'beam') {
        const a = U.clamp(z.life * 4, 0, 1);
        ctx.globalAlpha = a;
        const g = ctx.createLinearGradient(z.x - 26, 0, z.x + 26, 0);
        g.addColorStop(0, 'rgba(255,90,212,0)');
        g.addColorStop(0.5, 'rgba(255,150,235,.9)');
        g.addColorStop(1, 'rgba(255,90,212,0)');
        ctx.fillStyle = g;
        ctx.fillRect(z.x - 26, z.y, 52, 900);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.fillRect(z.x - 7, z.y, 14, 900);
      }
      ctx.restore();
    },

    /* קו אזהרה לפני הקרן */
    drawWarn(ctx, m) {
      if (m.dead || m.state !== 'warn') return;
      ctx.save();
      ctx.globalAlpha = 0.35 + Math.sin(m.t * 30) * 0.25;
      ctx.fillStyle = '#ff5ad4';
      ctx.fillRect(m.aimX - 3, m.y, 6, 900);
      ctx.restore();
    }
  };

  /* ============================================================
     צורות — לכל בוס סילואטה משלו
     ============================================================ */
  function fo(ctx, fill, lw, stroke) {
    ctx.fillStyle = fill; ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke || 'rgba(16,14,36,.85)'; ctx.stroke(); }
  }
  function eye(ctx, x, y, r, angry, col) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832);
    fo(ctx, '#ffffff', 2, 'rgba(16,14,36,.85)');
    ctx.beginPath(); ctx.arc(x + r * 0.18, y + r * 0.12, r * 0.5, 0, 6.2832);
    fo(ctx, col || '#e0334f', 0);
    if (angry) {
      ctx.beginPath();
      ctx.moveTo(x - r - 2, y - r - 1); ctx.lineTo(x + r * 0.7, y - r * 0.35);
      ctx.lineWidth = 4; ctx.strokeStyle = '#1d1a2e'; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  function bolts(ctx, x0, x1, y, n, col) {
    for (let i = 0; i < n; i++) {
      const x = U.lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1));
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.2832);
      fo(ctx, col || '#ffd447', 1.2);
    }
  }

  const SHAPES = {
    /* מוטו־מלך — מוטובאג ענק עם קסדה */
    motoking(ctx, m, d, t) {
      const w = d.w, h = d.h, f = m.dir;
      ctx.save(); ctx.scale(f, 1);
      /* גלגלים */
      for (const wx of [-w * 0.29, w * 0.29]) {
        ctx.beginPath(); ctx.arc(wx, -13, 15, 0, 6.2832);
        fo(ctx, '#3a3f52', 2.4);
        ctx.save(); ctx.translate(wx, -13); ctx.rotate(m.t * 9 * (m.state === 'dash' ? 2.2 : 1));
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(9, 0); ctx.moveTo(0, -9); ctx.lineTo(0, 9);
        ctx.lineWidth = 3; ctx.strokeStyle = '#9aa4bd'; ctx.stroke(); ctx.restore();
      }
      /* גוף */
      ctx.beginPath(); U.roundRect(ctx, -w / 2, -h, w, h - 12, 20);
      fo(ctx, d.body, 3);
      ctx.beginPath(); U.roundRect(ctx, -w / 2 + 6, -h + 6, w - 12, 18, 10);
      fo(ctx, U.shade(d.body, 0.3), 0);
      /* קסדה */
      ctx.beginPath(); U.roundRect(ctx, -w * 0.20, -h - 16, w * 0.40, 20, 9);
      fo(ctx, d.trim, 2.4);
      /* אנטנות */
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(s * 12, -h - 14);
        ctx.quadraticCurveTo(s * 24, -h - 34, s * 34, -h - 26);
        ctx.lineWidth = 3.4; ctx.strokeStyle = '#2a3048'; ctx.lineCap = 'round'; ctx.stroke();
        ctx.beginPath(); ctx.arc(s * 34, -h - 26, 4.4, 0, 6.2832); fo(ctx, d.trim, 1.6);
      }
      /* פנים */
      const dizzy = m.state === 'rest';
      eye(ctx, -13, -h * 0.55, 11, !dizzy);
      eye(ctx, 15, -h * 0.55, 11, !dizzy);
      if (dizzy) {
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(s * 14 + 1, -h - 26, 12, m.t * 8, m.t * 8 + 4.2);
          ctx.lineWidth = 2.6; ctx.strokeStyle = '#ffd447'; ctx.stroke();
        }
      }
      bolts(ctx, -w * 0.34, w * 0.34, -18, 4, d.trim);
      ctx.restore();
    },

    /* פטיש הענק — בוכנה על מסילה */
    crusher(ctx, m, d, t) {
      const w = d.w, h = d.h;
      /* בוכנה */
      ctx.beginPath(); U.roundRect(ctx, -14, -h - 260, 28, 260, 8);
      fo(ctx, '#5a6480', 2.4);
      for (let i = 0; i < 7; i++) {
        ctx.beginPath(); U.roundRect(ctx, -18, -h - 250 + i * 34, 36, 9, 4);
        fo(ctx, '#7d879f', 1.6);
      }
      /* ראש הפטיש */
      ctx.beginPath(); U.roundRect(ctx, -w / 2, -h, w, h, 12);
      fo(ctx, d.body, 3);
      ctx.beginPath(); U.roundRect(ctx, -w / 2 + 7, -h + 8, w - 14, 22, 8);
      fo(ctx, U.shade(d.body, 0.28), 0);
      /* לסת תחתונה משוננת */
      ctx.beginPath();
      ctx.moveTo(-w / 2, -18);
      for (let i = 0; i <= 6; i++) {
        ctx.lineTo(-w / 2 + (i + 0.5) * (w / 7), -2);
        ctx.lineTo(-w / 2 + (i + 1) * (w / 7), -18);
      }
      ctx.closePath();
      fo(ctx, '#c9d4e0', 2.4);
      eye(ctx, -17, -h * 0.6, 12, true, '#ffb04a');
      eye(ctx, 17, -h * 0.6, 12, true, '#ffb04a');
      /* נורית אזהרה */
      const warn = m.state === 'strike' || m.state === 'stuck';
      ctx.beginPath(); ctx.arc(0, -h - 8, 7, 0, 6.2832);
      fo(ctx, warn ? '#ff5040' : '#5a6480', 2);
      if (warn) {
        ctx.save(); ctx.globalAlpha = 0.4;
        ctx.beginPath(); ctx.arc(0, -h - 8, 15, 0, 6.2832); fo(ctx, '#ff5040', 0);
        ctx.restore();
      }
    },

    /* עכביש היער — תלוי על חוט */
    spider(ctx, m, d, t) {
      const w = d.w, h = d.h;
      /* חוט */
      ctx.beginPath(); ctx.moveTo(0, -h);
      ctx.lineTo(0, -h - 520);
      ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(230,240,255,.6)'; ctx.stroke();
      /* רגליים */
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ph = m.t * 6 + i * 1.1;
          ctx.beginPath();
          ctx.moveTo(s * w * 0.24, -h * 0.55);
          ctx.quadraticCurveTo(s * (w * 0.62 + i * 5), -h * 0.85 - Math.sin(ph) * 8,
                               s * (w * 0.70 + i * 9), -h * 0.12 + i * 7);
          ctx.lineWidth = 5.4; ctx.strokeStyle = d.dark; ctx.lineCap = 'round'; ctx.stroke();
          ctx.lineWidth = 2.4; ctx.strokeStyle = U.shade(d.body, 0.25); ctx.stroke();
        }
      }
      /* גוף */
      ctx.beginPath(); ctx.ellipse(0, -h * 0.46, w * 0.40, h * 0.40, 0, 0, 6.2832);
      fo(ctx, d.body, 3);
      ctx.beginPath(); ctx.ellipse(-w * 0.08, -h * 0.58, w * 0.20, h * 0.16, -0.3, 0, 6.2832);
      fo(ctx, U.shade(d.body, 0.3), 0);
      /* סימן על הגב */
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.72); ctx.lineTo(w * 0.13, -h * 0.44); ctx.lineTo(0, -h * 0.2);
      ctx.lineTo(-w * 0.13, -h * 0.44); ctx.closePath();
      fo(ctx, d.trim, 1.6);
      /* ארבע עיניים */
      eye(ctx, -15, -h * 0.30, 8.5, false, '#a8e05a');
      eye(ctx, 15, -h * 0.30, 8.5, false, '#a8e05a');
      eye(ctx, -6, -h * 0.16, 5.5, false, '#a8e05a');
      eye(ctx, 8, -h * 0.16, 5.5, false, '#a8e05a');
    },

    /* כדור השלג */
    snowball(ctx, m, d, t) {
      const r = d.w / 2;
      ctx.save();
      ctx.translate(0, -r);
      ctx.save();
      ctx.rotate(m.dir * m.t * (m.state === 'dash' ? 7 : 3));
      /* קרני קרח שמסתובבות עם הכדור */
      for (let i = 0; i < 8; i++) {
        const a = i * 0.7854;
        ctx.save(); ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(-9, -r + 3); ctx.lineTo(0, -r - 17); ctx.lineTo(9, -r + 3);
        ctx.closePath();
        fo(ctx, '#bfe4ff', 2.2);
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832);
      fo(ctx, d.body, 3.4);
      /* גושי קרח בניגודיות אמיתית */
      for (let i = 0; i < 9; i++) {
        const a = i * 0.7, rr = r * (0.30 + (i % 3) * 0.22);
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 7 + (i % 3) * 4, 0, 6.2832);
        fo(ctx, i % 2 ? '#a8cfef' : '#c6e2f7', 1.6, 'rgba(60,100,150,.45)');
      }
      /* בוהק */
      ctx.save(); ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.38, r * 0.30, r * 0.18, -0.6, 0, 6.2832);
      fo(ctx, '#ffffff', 0);
      ctx.restore();
      ctx.restore();

      /* פנים שלא מסתובבות */
      const dizzy = m.state === 'rest';
      eye(ctx, -16, -8, 12, !dizzy, '#1f5a94');
      eye(ctx, 16, -8, 12, !dizzy, '#1f5a94');
      ctx.beginPath();
      if (dizzy) {
        ctx.arc(0, 16, 11, 0, Math.PI * 2);
        fo(ctx, '#1f5a94', 0);
      } else {
        ctx.moveTo(-16, 22); ctx.quadraticCurveTo(0, 8, 16, 22);
        ctx.lineWidth = 4; ctx.strokeStyle = '#1f5a94'; ctx.lineCap = 'round'; ctx.stroke();
      }
      ctx.restore();
      /* אבק שלג בזמן הסתערות */
      if (m.state === 'dash' && Math.random() < 0.5) {
        G.Engine.particles.spawn({
          kind: 'puff', x: m.x - m.dir * r, y: m.y - U.rand(4, 26),
          vx: -m.dir * U.rand(40, 130), vy: U.rand(-90, -20), g: 190, life: 0.5,
          size: U.rand(4, 9), color: 'rgba(255,255,255,.8)'
        });
      }
    },

    /* לוע האש */
    magma(ctx, m, d, t) {
      const w = d.w, h = d.h;
      const open = m.state === 'open';
      /* בסיס סלע */
      ctx.beginPath();
      ctx.moveTo(-w / 2 - 10, 0);
      ctx.quadraticCurveTo(-w * 0.36, -h * 0.9, 0, -h);
      ctx.quadraticCurveTo(w * 0.36, -h * 0.9, w / 2 + 10, 0);
      ctx.closePath();
      fo(ctx, d.dark, 3);
      /* זרם לבה */
      const lg = ctx.createLinearGradient(0, -h, 0, 0);
      lg.addColorStop(0, '#ffd447'); lg.addColorStop(1, d.body);
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, 0);
      ctx.quadraticCurveTo(-w * 0.2, -h * 0.6, 0, -h * 0.72);
      ctx.quadraticCurveTo(w * 0.2, -h * 0.6, w * 0.28, 0);
      ctx.closePath();
      ctx.fillStyle = lg; ctx.fill();
      /* לוע */
      ctx.beginPath();
      ctx.ellipse(0, -h * 0.72, w * 0.30, open ? h * 0.26 : h * 0.09, 0, 0, 6.2832);
      fo(ctx, open ? '#ffe36a' : '#5a1f10', 3);
      if (open) {
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.70, w * 0.19, h * 0.16, 0, 0, 6.2832);
        fo(ctx, '#fff6d8', 0);
      }
      /* שיניים */
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 13 - 5, -h * 0.72 - (open ? h * 0.22 : h * 0.07));
        ctx.lineTo(i * 13, -h * 0.72 - (open ? h * 0.10 : h * 0.02));
        ctx.lineTo(i * 13 + 5, -h * 0.72 - (open ? h * 0.22 : h * 0.07));
        ctx.closePath();
        fo(ctx, '#f4ead6', 1.4);
      }
      eye(ctx, -w * 0.26, -h * 1.0, 12, true, '#ffd447');
      eye(ctx, w * 0.26, -h * 1.0, 12, true, '#ffd447');
      /* גיצים */
      if (open && Math.random() < 0.4) {
        G.Engine.particles.spawn({
          kind: 'square', x: m.x + U.rand(-20, 20), y: m.y - h * 0.8,
          vx: U.rand(-40, 40), vy: U.rand(-170, -70), g: 320, life: 0.7, size: 4,
          color: '#ffd447'
        });
      }
    },

    /* רחפן הניאון */
    drone(ctx, m, d, t) {
      const w = d.w, h = d.h;
      /* מדחפים */
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(s * w * 0.42, -h * 0.72);
        ctx.beginPath(); ctx.ellipse(0, 0, 20, 5 + Math.abs(Math.sin(m.t * 30)) * 3, 0, 0, 6.2832);
        ctx.fillStyle = 'rgba(180,220,255,.35)'; ctx.fill();
        ctx.beginPath(); U.roundRect(ctx, -5, -4, 10, 22, 4);
        fo(ctx, d.dark, 2);
        ctx.restore();
      }
      /* גוף */
      ctx.beginPath(); U.roundRect(ctx, -w / 2, -h, w, h * 0.78, 16);
      fo(ctx, d.body, 3);
      ctx.beginPath(); U.roundRect(ctx, -w / 2 + 8, -h + 7, w - 16, 14, 7);
      fo(ctx, U.shade(d.body, 0.3), 0);
      /* פס ניאון */
      ctx.beginPath(); U.roundRect(ctx, -w * 0.40, -h * 0.40, w * 0.80, 7, 4);
      fo(ctx, d.trim, 0);
      ctx.save(); ctx.globalAlpha = 0.45;
      ctx.beginPath(); U.roundRect(ctx, -w * 0.44, -h * 0.44, w * 0.88, 15, 8);
      fo(ctx, d.trim, 0); ctx.restore();
      /* עדשה */
      const warn = m.state === 'warn' || m.state === 'fire';
      ctx.beginPath(); ctx.arc(0, -h * 0.20, 15, 0, 6.2832);
      fo(ctx, warn ? '#ff5ad4' : '#1b2133', 3);
      ctx.beginPath(); ctx.arc(0, -h * 0.20, 7, 0, 6.2832);
      fo(ctx, warn ? '#fff' : '#63e8ff', 0);
      eye(ctx, -w * 0.28, -h * 0.55, 9, true, '#ff5ad4');
      eye(ctx, w * 0.28, -h * 0.55, 9, true, '#ff5ad4');
    },

    /* צמח טורף */
    flytrap(ctx, m, d, t) {
      const w = d.w, h = d.h, f = m.dir, ext = m.ext || 0;
      const hx = f * ext, hy = -h * 0.86 - ext * 0.10;

      /* עציץ שורשים */
      ctx.beginPath();
      ctx.moveTo(-w * 0.46, 0);
      ctx.quadraticCurveTo(-w * 0.32, -30, -w * 0.17, -34);
      ctx.lineTo(w * 0.17, -34);
      ctx.quadraticCurveTo(w * 0.32, -30, w * 0.46, 0);
      ctx.closePath();
      fo(ctx, '#6b4f2a', 3);
      ctx.beginPath(); U.roundRect(ctx, -w * 0.30, -44, w * 0.60, 14, 6);
      fo(ctx, '#8a6b42', 2.4);

      /* עלים בבסיס */
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * 10, -46);
        ctx.quadraticCurveTo(sgn * 50, -72, sgn * 60, -34);
        ctx.quadraticCurveTo(sgn * 30, -30, sgn * 10, -46);
        ctx.closePath();
        fo(ctx, '#7fc94e', 2.6);
        ctx.beginPath();
        ctx.moveTo(sgn * 12, -45); ctx.quadraticCurveTo(sgn * 34, -50, sgn * 55, -37);
        ctx.lineWidth = 1.8; ctx.strokeStyle = 'rgba(30,70,25,.5)'; ctx.stroke();
      }

      /* גבעול — קו עבה שמתעקל, לא טריז דק */
      const cx = hx * 0.45, cy = -h * 0.52;
      for (const pass of [0, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.quadraticCurveTo(cx, cy, hx, hy);
        ctx.lineWidth = pass ? 12 : 19;
        ctx.strokeStyle = pass ? '#5cb03f' : '#2f6b22';
        ctx.lineCap = 'round';
        ctx.stroke();
      }
      /* קוצים על הגבעול */
      for (let i = 1; i <= 3; i++) {
        const u = i / 4, iu = 1 - u;
        const px = iu * iu * 0 + 2 * iu * u * cx + u * u * hx;
        const py = iu * iu * -40 + 2 * iu * u * cy + u * u * hy;
        const sgn = i % 2 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(px, py - 7); ctx.lineTo(px + sgn * 15, py - 2); ctx.lineTo(px, py + 7);
        ctx.closePath();
        fo(ctx, '#7fc94e', 1.8);
      }

      /* ראש */
      ctx.save();
      ctx.translate(hx, hy);
      ctx.scale(f, 1);
      ctx.rotate(-0.18);
      const bite = (m.state === 'strike' || m.state === 'stuck') ? 1 : 0;
      /* גרון */
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, 6.2832);
      fo(ctx, d.trim, 2.6);
      for (const sgn of [-1, 1]) {
        ctx.save();
        ctx.rotate(sgn * (bite ? 0.12 : 0.55));
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.quadraticCurveTo(w * 0.34, sgn * h * 0.38, w * 0.56, sgn * h * 0.06);
        ctx.quadraticCurveTo(w * 0.26, sgn * h * 0.015, -8, 0);
        ctx.closePath();
        fo(ctx, d.body, 3);
        /* אור על הצד העליון */
        if (sgn < 0) {
          ctx.save(); ctx.globalAlpha = 0.3;
          ctx.beginPath();
          ctx.moveTo(0, -3);
          ctx.quadraticCurveTo(w * 0.30, -h * 0.28, w * 0.48, -h * 0.06);
          ctx.quadraticCurveTo(w * 0.24, -h * 0.10, 0, -3);
          ctx.closePath();
          fo(ctx, '#c6f09a', 0);
          ctx.restore();
        }
        /* שיניים */
        for (let i = 1; i <= 5; i++) {
          const px = U.lerp(4, w * 0.50, i / 6);
          ctx.beginPath();
          ctx.moveTo(px - 4, sgn * h * 0.05);
          ctx.lineTo(px + 4, sgn * h * 0.05);
          ctx.lineTo(px, sgn * -h * 0.015);
          ctx.closePath();
          fo(ctx, '#f4ead6', 1.3);
        }
        ctx.restore();
      }
      eye(ctx, -1, -10, 8.5, true, '#4f2a1a');
      eye(ctx, 13, -6, 8.5, true, '#4f2a1a');
      ctx.restore();
    }
  };

  MB.SHAPES = SHAPES;
})(window.G);
