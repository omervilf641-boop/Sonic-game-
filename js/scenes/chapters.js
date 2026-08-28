/* ============================================================
   מנוע שלב משותף (LevelPlay) + מסך בחירת פרקים
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  /* ============================================================
     LevelPlay — כל ההיגיון המשותף לשלבים
     ============================================================ */
  class LevelPlay {
    constructor(L, opt) {
      this.L = L;
      this.th = G.THEMES[L.theme];
      this.opt = Object.assign({ mode: 'platform', hazards: true, timer: false }, opt || {});
      this.charId = this.opt.charId || G.Save.activeCharacter(this.opt.blockedChars);
      const cdef = G.CHARS[this.charId] || G.CHARS.sonic;
      this.player = new G.Player(L.world, L.spawn.x, L.spawn.y, {
        canRoll: true, charId: this.charId, ability: cdef.ability, attack: cdef.attack,
        findTarget: (x, y, r) => this.findTarget(x, y, r)
      });
      this.shieldProgress = 0;
      this.shieldNeed = 50;
      this.ringTarget = Math.max(8, Math.round(L.rings.length * 0.6));
      this.hintT = 5.2;
      this.player.rings = 0;
      this.camX = L.spawn.x; this.camY = L.spawn.y - 150;
      this.zoom = 1;
      this.canZoom = ['platform', 'race', 'run'].indexOf(this.opt.mode) !== -1;
      this.t = 0;
      this.respawn = { x: L.spawn.x, y: L.spawn.y };
      this.goalHit = false;
      this.goalT = 0;
      this.ringsCollected = 0;
      this.hits = 0;
      this.loopState = null;
      this.msg = null;
      this.rescued = [];
      this.gemsGot = 0;
      this.fadeIn = 1;
    }

    say(text, dur, color, y) { this.msg = { text, t: dur || 2.2, color, y: y || 92 }; }

    /* המרה מקואורדינטות עולם לקואורדינטות מסך (מתחשב בזום) */
    toScreen(x, y) {
      return {
        x: (x - this.camX) * this.zoom + G.W / 2,
        y: (y - this.camY) * this.zoom + G.H / 2
      };
    }

    worldTransform(ctx) {
      ctx.translate(G.W / 2, G.H / 2);
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-this.camX, -this.camY);
    }

    /* ---------------- עדכון ---------------- */
    update(dt) {
      this.t += dt;
      if (this.fadeIn > 0) this.fadeIn -= dt * 2;
      const L = this.L, p = this.player;

      L.world.updateMovers(dt, this.t);

      if (this.goalHit) {
        this.goalT += dt;
        p.controlLock = 1;
        p.winT = 1;
        p.update(dt, null);
      } else if (this.loopState) {
        this.updateLoop(dt);
      } else {
        p.update(dt, G.Input);
        this.checkLoopEntry();
      }

      this.collideRings(dt);
      this.collideBoxes();
      this.collideSprings();
      this.collideBoosts();
      this.collideBadniks(dt);
      this.updateMinibosses(dt);
      if (this.opt.hazards) this.collideSpikes();
      this.collideCheckpoints();
      this.collideCapsules(dt);
      this.collideGems();
      this.checkGoal();
      this.checkFall();

      this.updateCamera(dt);
      if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
      if (this.hintT > 0) this.hintT -= dt;
      for (const s of L.springs) if (s.t > 0) s.t -= dt * 3.4;
    }

    updateCamera(dt) {
      const p = this.player;
      const look = U.clamp(p.vx * 0.22, -150, 150);
      const tx = p.x + look;
      const ty = p.grounded ? p.y - 168 : U.clamp(p.y - 168, this.camY - 130, this.camY + 190);
      const k = 1 - Math.pow(0.0016, dt);
      this.camX = U.lerp(this.camX, tx, k);
      this.camY = U.lerp(this.camY, ty, Math.min(1, k * 0.75));
      /* זום החוצה לפי מהירות — נותן תחושת מהירות אמיתית */
      const sp = Math.abs(p.vx);
      const zTarget = this.canZoom ? 1 - U.clamp((sp - 300) / 3600, 0, 0.12) : 1;
      this.zoom = U.lerp(this.zoom, zTarget, Math.min(1, dt * 2.0));
      const halfW = (G.W / 2) / this.zoom;
      const halfH = (G.H / 2) / this.zoom;
      this.camX = U.clamp(this.camX, halfW, Math.max(halfW, this.L.width - halfW));
      this.camY = U.clamp(this.camY, halfH - 120, Math.max(halfH - 120, this.L.height - halfH));
    }

    /* ---------------- לולאות ---------------- */
    checkLoopEntry() {
      const p = this.player;
      if (!p.grounded || Math.abs(p.vx) < 250) return;
      for (const lp of this.L.loops) {
        const bottom = lp.y + lp.r;
        if (Math.abs(p.y - bottom) > 26) continue;
        const entryL = lp.x - lp.r, entryR = lp.x + lp.r;
        if (p.vx > 0 && p.x > entryL - 16 && p.x < entryL + 26) {
          this.loopState = { lp, theta: Math.PI / 2, dir: -1, done: 0 };
          G.Audio.sfx('boost');
          return;
        }
        if (p.vx < 0 && p.x < entryR + 16 && p.x > entryR - 26) {
          this.loopState = { lp, theta: Math.PI / 2, dir: 1, done: 0 };
          G.Audio.sfx('boost');
          return;
        }
      }
    }

    updateLoop(dt) {
      const st = this.loopState, p = this.player, lp = st.lp;
      const speed = Math.max(430, Math.abs(p.vx));
      const dTheta = (speed / lp.r) * dt * st.dir;
      st.theta += dTheta;
      st.done += Math.abs(dTheta);
      p.x = lp.x + Math.cos(st.theta) * lp.r;
      p.y = lp.y + Math.sin(st.theta) * lp.r;
      p.vx = st.dir < 0 ? speed : -speed;
      p.vy = 0;
      p.grounded = true;
      p.state = 'run';
      p.facing = st.dir < 0 ? 1 : -1;
      p.animT += dt;
      p.loopAngle = st.theta - Math.PI / 2;
      if (Math.random() < dt * 22) {
        G.Engine.particles.sparkle(p.x, p.y - 20, '#ffffff', 1);
      }
      if (st.done >= Math.PI * 2) {
        p.loopAngle = 0;
        p.y = lp.y + lp.r;
        p.x = lp.x + (st.dir < 0 ? lp.r + 4 : -lp.r - 4);
        this.loopState = null;
      }
    }

    /* ---------------- התנגשויות ---------------- */
    collideRings(dt) {
      const p = this.player;
      const px = p.x, py = p.y - 24;
      for (const r of this.L.rings) {
        if (r.got) continue;
        const d = U.dist(px, py, r.x, r.y);
        /* מגנט עדין — טבעות קרובות נמשכות אליך */
        if (d < 96 && d > 20 && dt) {
          const k = Math.min(1, dt * (7 - d / 20));
          r.x += (px - r.x) * k;
          r.y += (py - r.y) * k;
        }
        if (d < 34) {
          r.got = true;
          p.rings++; this.ringsCollected++;
          G.Audio.sfx('ring', this.ringsCollected);
          G.Engine.particles.ringPop(r.x, r.y);
          if (!p.shield) {
            this.shieldProgress++;
            if (this.shieldProgress >= this.shieldNeed) {
              this.shieldProgress = 0;
              p.shield = true;
              G.Audio.sfx('medal');
              G.Engine.flash('#bfefff', 0.35);
              G.Engine.particles.burst(p.x, p.y - 26, 26, {
                color: ['#8ef0ff', '#ffffff'], speedMax: 240, lifeMax: 0.9, g: 60
              });
              this.say('קיבלת מגן!', 2.2, '#8ef0ff');
            }
          }
        }
      }
    }

    collideGems() {
      const p = this.player;
      for (const g of this.L.gems) {
        if (g.got) continue;
        if (U.dist(p.x, p.y - 24, g.x, g.y) < 40) {
          g.got = true; this.gemsGot++;
          G.Audio.sfx('medal');
          G.Engine.particles.burst(g.x, g.y, 22, { color: ['#63e8ff', '#ffffff'], speedMax: 240, lifeMax: 0.8 });
          G.Engine.particles.popup(g.x, g.y - 20, 'גביש!', '#63e8ff');
        }
      }
    }

    collideBoxes() {
      const p = this.player;
      for (const b of this.L.boxes) {
        if (b.used) continue;
        const box = { x: b.x - 19, y: b.y - 38, w: 38, h: 38 };
        if (!U.aabb(p.box, box)) continue;
        const hitTop = p.vy > 0 && p.y - 12 <= b.y - 38 + 20;
        if (hitTop || p.state === 'roll') {
          b.used = true;
          if (p.vy > 0) { p.vy = -460; p.noCut = true; }
          G.Audio.sfx('break');
          G.Engine.particles.burst(b.x, b.y - 19, 16, {
            kind: 'square', color: ['#f3f6ff', '#b9c3dd', '#25306b'], speedMax: 240, lifeMax: 0.7
          });
          if (b.kind === 'ring') {
            p.rings += 10; this.ringsCollected += 10;
            G.Engine.particles.popup(b.x, b.y - 46, '+10', '#ffd447');
            G.Audio.sfx('ring', 1);
          } else if (b.kind === 'speed') {
            p.boostT = 4.5;
            G.Engine.particles.popup(b.x, b.y - 46, 'מהירות!', '#63e8ff');
            G.Audio.sfx('boost');
          } else {
            p.invuln = Math.max(p.invuln, 6);
            G.Engine.particles.popup(b.x, b.y - 46, 'מגן!', '#8ef0ff');
          }
        }
      }
    }

    collideSprings() {
      const p = this.player;
      for (const s of this.L.springs) {
        const box = s.dir === 'up' ? { x: s.x - 26, y: s.y - 40, w: 52, h: 42 }
                                   : { x: s.x - 22, y: s.y - 50, w: 44, h: 52 };
        if (!U.aabb(p.box, box)) continue;
        if (s.dir === 'up' && p.vy >= -10) {
          p.y = s.y - 34;
          p.bounce(s.power);
          s.t = 1;
          G.Audio.sfx('spring');
          G.Engine.particles.burst(s.x, s.y - 20, 12, {
            color: ['#ffffff', '#ffd447'], speedMax: 210, lifeMax: 0.5, angle: -Math.PI / 2, spread: 1.1
          });
        } else if (s.dir !== 'up') {
          p.vx = (s.dir === 'right' ? 1 : -1) * s.power;
          p.facing = s.dir === 'right' ? 1 : -1;
          s.t = 1;
          G.Audio.sfx('spring');
        }
      }
    }

    collideBoosts() {
      const p = this.player;
      for (const b of this.L.boosts) {
        if (!p.grounded) continue;
        if (Math.abs(p.y - b.y) > 22) continue;
        if (p.x < b.x - b.w / 2 || p.x > b.x + b.w / 2) continue;
        if (b.cool > 0) continue;
        p.vx = (p.vx >= 0 ? 1 : -1) * Math.max(Math.abs(p.vx), b.power);
        p.boostT = Math.max(p.boostT, 1.4);
        b.cool = 0.6;
        G.Audio.sfx('boost');
        G.Engine.particles.burst(p.x, p.y - 20, 14, {
          color: ['#63e8ff', '#ffffff'], speedMax: 300, lifeMax: 0.5,
          angle: p.vx > 0 ? Math.PI : 0, spread: 0.7
        });
        G.Engine.shake(5, 0.2);
      }
      for (const b of this.L.boosts) if (b.cool > 0) b.cool -= G.Engine.dt;
    }

    /* המטרה הקרובה ביותר — בשביל נעילת המטרה של סוניק */
    findTarget(x, y, range) {
      let best = null, bd = range * range;
      const consider = (tx, ty) => {
        const d = (tx - x) * (tx - x) + (ty - y) * (ty - y);
        if (d < bd) { bd = d; best = { x: tx, y: ty }; }
      };
      for (const b of this.L.badniks) if (!b.dead) consider(b.x, b.y - 18);
      for (const m of this.L.minibosses) if (!m.dead) consider(m.x, m.y - m.def.h * 0.5);
      return best;
    }

    /* המכה או הקליעים פגעו בקופסה הזאת? מחזיר עוצמה, או 0 */
    attackHits(box, memo) {
      const p = this.player;
      const ab = p.attackBox();
      if (ab && U.aabb(ab, box) && p.atkHit && p.atkHit.indexOf(memo) === -1) {
        p.atkHit.push(memo);
        return p.attackPower();
      }
      for (const sh of p.shots) {
        const sb = { x: sh.x - 13, y: sh.y - 13, w: 26, h: 26 };
        if (U.aabb(sb, box) && sh.hit.indexOf(memo) === -1) {
          sh.hit.push(memo);
          return sh.power;
        }
      }
      return 0;
    }

    popBadnik(b, h) {
      b.dead = true;
      G.Audio.sfx('pop');
      G.Engine.freeze(0.05);
      G.Engine.shake(6, 0.2);
      G.Engine.particles.burst(b.x, b.y - h / 2, 18, {
        kind: 'square', color: ['#ffd447', '#ff6a4a', '#c9d4e0'], speedMax: 260, lifeMax: 0.8
      });
      G.Engine.particles.popup(b.x, b.y - h - 14, '+100', '#ffd447');
      this.score = (this.score || 0) + 100;
    }

    collideBadniks(dt) {
      const p = this.player;
      for (const b of this.L.badniks) {
        if (b.dead) continue;
        b.t += dt;
        /* תנועה */
        if (b.range > 0) {
          const k = Math.sin(b.t * (b.type === 'buzzer' ? 0.9 : 1.2));
          b.x = b.hx + k * b.range;
          b.dir = k > 0 ? -1 : 1;
        }
        const h = b.type === 'buzzer' ? 30 : 38;
        const box = { x: b.x - 20, y: b.y - h, w: 40, h };

        /* מכה או קליע — הורגים בלי לגעת */
        if (this.attackHits(box, b)) { this.popBadnik(b, h); continue; }

        if (!U.aabb(p.box, box)) continue;

        const stomping = (p.vy > 60 && p.y - 10 <= b.y - h * 0.5) || p.state === 'roll';
        if (stomping) {
          b.dead = true;
          if (p.vy > 0) p.vy = -540; else p.vy = Math.min(p.vy, -320);
          p.noCut = true;
          G.Audio.sfx('pop');
          G.Engine.freeze(0.05);
          G.Engine.shake(6, 0.2);
          G.Engine.particles.burst(b.x, b.y - h / 2, 18, {
            kind: 'square', color: ['#ffd447', '#ff6a4a', '#c9d4e0'], speedMax: 260, lifeMax: 0.8
          });
          G.Engine.particles.popup(b.x, b.y - h - 14, '+100', '#ffd447');
          this.score = (this.score || 0) + 100;
        } else if (this.opt.hazards) {
          const r = p.hurt(b.x);
          if (r) { this.hits++; this.scatterRings(r.lost); }
        }
      }
    }

    /* פגיעה בשחקן ממקור כלשהו */
    damage(fromX) {
      if (!this.opt.hazards) return;
      const r = this.player.hurt(fromX);
      if (r) { this.hits++; this.scatterRings(r.lost); }
    }

    updateMinibosses(dt) {
      const p = this.player;
      for (const m of this.L.minibosses) {
        G.MiniBoss.update(m, dt, this);
        /* כל עוד הקרב פעיל — לא בורחים ממנו */
        if (m.active && !m.dead) {
          const lo = m.gx0 + 18, hi = m.gx1 - 18;
          if (p.x < lo) { p.x = lo; if (p.vx < 0) p.vx = 0; }
          if (p.x > hi) { p.x = hi; if (p.vx > 0) p.vx = 0; }
        }
      }
    }

    collideSpikes() {
      const p = this.player;
      for (const s of this.L.spikes) {
        const box = { x: s.x - s.w / 2, y: s.y - 21, w: s.w, h: 21 };
        if (!U.aabb(p.box, box)) continue;
        if (p.vy >= 0 && p.y <= s.y + 6) {
          const r = p.hurt(p.x - U.sign(p.vx || 1) * 30);
          if (r) { this.hits++; this.scatterRings(r.lost); }
        }
      }
    }

    scatterRings(n) {
      const p = this.player;
      const k = Math.min(n, 14);
      for (let i = 0; i < k; i++) {
        const a = -Math.PI / 2 + (i - k / 2) * 0.32;
        G.Engine.particles.spawn({
          kind: 'star', x: p.x, y: p.y - 24,
          vx: Math.cos(a) * U.rand(120, 260), vy: Math.sin(a) * U.rand(180, 340),
          g: 700, drag: 0.99, life: 1.1, size: 8, color: '#ffcf33', spin: 9
        });
      }
      if (n > 0) G.Engine.particles.popup(p.x, p.y - 60, '-' + n, '#ff7a7a');
      else G.Engine.particles.popup(p.x, p.y - 60, 'אאוץ׳!', '#ff7a7a');
    }

    collideCheckpoints() {
      const p = this.player;
      for (const c of this.L.checkpoints) {
        if (c.on) continue;
        if (Math.abs(p.x - c.x) < 26 && Math.abs(p.y - c.y) < 90) {
          c.on = true;
          this.respawn = { x: c.x, y: c.y };
          G.Audio.sfx('checkpoint');
          G.Engine.particles.sparkle(c.x, c.y - 62, '#8effc0', 14);
          this.say('נקודת בדיקה!', 1.6, '#8effc0');
        }
      }
    }

    collideCapsules(dt) {
      const p = this.player;
      for (const c of this.L.capsules) {
        if (c.pressed) { c.open = Math.min(1, c.open + dt * 1.4); continue; }
        const btn = { x: c.x - 18, y: c.y - 90, w: 36, h: 22 };
        if (U.aabb(p.box, btn) && p.vy >= -20) {
          c.pressed = true;
          p.vy = -460; p.noCut = true;
          G.Audio.sfx('rescue');
          G.Engine.flash('#ffffff', 0.5);
          G.Engine.shake(8, 0.35);
          G.Engine.particles.burst(c.x, c.y - 40, 30, {
            color: ['#ffffff', '#ffd447', '#8ef0ff'], speedMax: 300, lifeMax: 1.1
          });
          this.rescued.push(c.who);
          G.Save.rescue(c.who);
          const nm = G.CHARS[c.who].name;
          this.say('הצלת את ' + nm + '!', 2.6, '#8effc0');
          if (this.opt.onRescue) this.opt.onRescue(c.who);
        }
      }
    }

    checkGoal() {
      if (this.goalHit || !this.L.goalX) return;
      const p = this.player;
      if (p.x >= this.L.goalX - 22) {
        this.goalHit = true;
        this.player.controlLock = 99;
        this.player.vx *= 0.35;
        G.Audio.sfx('goal');
        G.Engine.flash('#ffffff', 0.4);
        for (let i = 0; i < 3; i++) {
          G.Engine.particles.burst(this.L.goalX + U.rand(-60, 60), this.L.goalY - 90 - i * 30, 20, {
            kind: 'star', color: ['#ffd447', '#ffffff', '#63e8ff', '#8effc0'],
            speedMax: 340, lifeMax: 1.4, g: 260, sizeMin: 4, sizeMax: 9
          });
        }
        if (this.opt.onGoal) this.opt.onGoal();
      }
    }

    checkFall() {
      const p = this.player;
      if (p.y < this.L.killY) return;
      if (this.opt.mode === 'race') {
        /* במרוץ אין נפילה — פשוט מחזירים לקרקע */
        p.y = this.respawn.y; p.x = Math.max(this.respawn.x, p.x - 60);
        p.vy = 0; p.vx = 200;
        G.Audio.sfx('spring');
        return;
      }
      p.reset(this.respawn.x, this.respawn.y - 10);
      p.rings = Math.max(0, p.rings);
      this.hits++;
      G.Audio.sfx('lose');
      G.Engine.flash('#000000', 0.5);
      this.say('נסה שוב!', 1.6, '#ffd447');
      this.camX = p.x; this.camY = p.y - 150;
    }

    /* ---------------- ציור ---------------- */
    draw(ctx) {
      const L = this.L, th = this.th, t = this.t;
      G.BG.draw(ctx, L.theme, this.camX, this.camY - G.H / 2, t, { haze: false });

      ctx.save();
      this.worldTransform(ctx);
      const halfV = (G.W / 2) / this.zoom + 150;
      const vx0 = this.camX - halfV, vx1 = this.camX + halfV;

      /* קיר רקע כהה — נותן עומק ומסמן בורות */
      const by = L.backY == null ? L.spawn.y + 20 : L.backY;
      const deep = U.shade(th.dirt2, -0.62);
      const wg = ctx.createLinearGradient(0, by - 24, 0, by + 300);
      wg.addColorStop(0, U.rgba(th.dirtLine, 0));
      wg.addColorStop(0.22, 'rgba(0,0,0,0.34)');
      wg.addColorStop(1, deep);
      ctx.fillStyle = wg;
      ctx.fillRect(vx0 - 200, by - 24, (vx1 - vx0) + 400, L.height - by + 600);

      /* לולאות */
      for (const lp of L.loops) {
        if (lp.x + lp.r < vx0 || lp.x - lp.r > vx1) continue;
        G.Art.loopRing(ctx, lp.x, lp.y, lp.r, th);
      }

      /* קרקע */
      for (const pl of L.plates) {
        if (pl.x + pl.w < vx0 || pl.x > vx1) continue;
        if (pl.slope) this.drawSlope(ctx, pl, th);
        else {
          const terrain = pl.h >= 90;
          G.BG.groundBlock(ctx, terrain ? pl.x - 2 : pl.x, pl.y, terrain ? pl.w + 4 : pl.w, pl.h, th,
            { top: pl.top, radius: terrain ? 0 : pl.radius, outline: terrain ? false : true });
        }
      }

      /* פלטפורמות נעות */
      for (const m of L.world.movers) {
        if (m.x + m.w < vx0 || m.x > vx1) continue;
        G.Art.platform(ctx, m.x + m.w / 2, m.y, m.w, m.h, th);
      }

      /* שלטים */
      for (const s of L.signs) if (s.x > vx0 && s.x < vx1) G.Art.sign(ctx, s.x, s.y, s.text);

      /* לוחות האצה */
      for (const b of L.boosts) if (b.x > vx0 && b.x < vx1) G.Art.boostPad(ctx, b.x, b.y, t, b.w);

      /* קוצים */
      for (const s of L.spikes) if (s.x > vx0 && s.x < vx1) G.Art.spikes(ctx, s.x, s.y, s.w, true);

      /* קפיצים */
      for (const s of L.springs) if (s.x > vx0 && s.x < vx1) G.Art.spring(ctx, s.x, s.y, t, Math.max(0, s.t), s.dir);

      /* קופסאות */
      for (const b of L.boxes) if (!b.used && b.x > vx0 && b.x < vx1) G.Art.itemBox(ctx, b.x, b.y, t, b.kind);

      /* נקודות בדיקה */
      for (const c of L.checkpoints) if (c.x > vx0 && c.x < vx1) G.Art.checkpoint(ctx, c.x, c.y, t, c.on);

      /* גבישים */
      for (const g of L.gems) if (!g.got && g.x > vx0 && g.x < vx1) G.Art.gem(ctx, g.x, g.y, t);

      /* טבעות */
      for (const r of L.rings) if (!r.got && r.x > vx0 && r.x < vx1) G.Art.ring(ctx, r.x, r.y, t);

      /* רובוטים */
      for (const b of L.badniks) {
        if (b.dead || b.x < vx0 || b.x > vx1) continue;
        G.Art.badnik(ctx, b.type, b.x, b.y, t, { facing: b.dir });
      }

      /* מיני־בוסים */
      for (const m of L.minibosses) {
        if (m.x < vx0 - 400 || m.x > vx1 + 400) continue;
        G.MiniBoss.drawWarn(ctx, m);
        G.MiniBoss.draw(ctx, m, t);
      }

      /* קפסולות */
      for (const c of L.capsules) {
        if (c.x < vx0 - 80 || c.x > vx1 + 80) continue;
        if (c.open >= 1) {
          G.Art.char(ctx, c.who, c.x, c.y, {
            t, scale: 1.1, facing: -1, anim: 'idle', armUp: true, smile: 'big'
          });
        } else {
          G.Art.capsule(ctx, c.x, c.y, t, c);
        }
      }

      /* יריב במרוץ */
      if (this.rival) {
        G.Art.badnik(ctx, 'racer', this.rival.x, this.rival.y, t, { facing: 1, scale: 1.1 });
      }

      /* שער סיום */
      if (L.goalX) G.Art.goalPost(ctx, L.goalX, L.goalY, t, this.goalHit);

      /* חלקיקים מאחורי השחקן */
      G.Engine.particles.draw(ctx, 1);

      /* שחקן */
      const p = this.player;
      if (p.loopAngle) {
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.loopAngle); ctx.translate(-p.x, -p.y);
        p.draw(ctx, t);
        ctx.restore();
      } else {
        p.draw(ctx, t);
      }

      G.Engine.particles.draw(ctx, 0);
      ctx.restore();

      /* שכבת חזית + תאורת אווירה */
      G.BG.foreground(ctx, L.theme, this.camX, this.camY - G.H / 2, t);
      G.BG.ambientLight(ctx, L.theme);

      /* הודעה קופצת */
      if (this.msg) {
        const a = Math.min(1, this.msg.t * 2.2);
        ctx.save(); ctx.globalAlpha = a;
        G.UI.pill(ctx, G.W / 2, this.msg.y || 92, this.msg.text, 'rgba(10,18,44,.82)', this.msg.color || '#fff', 20);
        ctx.restore();
      }
      /* רמז יכולת בתחילת השלב */
      if (this.hintT > 0 && this.opt.showAbility !== false) {
        const cdef = G.CHARS[this.charId] || G.CHARS.sonic;
        const a = Math.min(1, this.hintT * 1.4);
        ctx.save(); ctx.globalAlpha = a;
        const label = cdef.name + ' · ' + cdef.abilityName + ' — ' + cdef.abilityHint;
        G.UI.pill(ctx, G.W / 2, G.H - 34, label, 'rgba(10,18,44,.82)', '#cfe6ff', 16);
        if (cdef.attackName) {
          const how = G.Input.usedTouch && !G.Input.usedKeys ? 'כפתור תקוף' : 'כפתור X';
          G.UI.pill(ctx, G.W / 2, G.H - 68,
            'מכה: ' + cdef.attackName + ' — ' + how, 'rgba(44,12,26,.82)', '#ffb0b0', 15);
        }
        ctx.restore();
      }

      if (this.fadeIn > 0) {
        ctx.save(); ctx.globalAlpha = Math.max(0, this.fadeIn);
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, G.W, G.H); ctx.restore();
      }
    }

    drawSlope(ctx, pl, th) {
      const { x, y0, y1, w } = pl;
      const base = Math.max(y0, y1) + (pl.h || 400);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x + w, y1);
      ctx.lineTo(x + w, base);
      ctx.lineTo(x, base);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, Math.min(y0, y1), 0, base);
      g.addColorStop(0, th.dirt); g.addColorStop(1, th.dirt2);
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.strokeStyle = U.rgba(th.dirtLine, 0.5); ctx.lineWidth = 3;
      for (let i = 0; i < 14; i++) {
        const yy = Math.min(y0, y1) + 26 + i * 34;
        ctx.beginPath();
        for (let xx = x - 20; xx < x + w + 20; xx += 26) {
          const off = ((Math.floor(xx / 26) + i) % 2) * 8;
          ctx.moveTo(xx, yy + off); ctx.lineTo(xx + 15, yy + off);
        }
        ctx.stroke();
      }
      ctx.restore();
      /* פס דשא לאורך המדרון */
      ctx.lineWidth = 17; ctx.lineCap = 'butt';
      ctx.strokeStyle = th.groundTop2;
      ctx.beginPath(); ctx.moveTo(x, y0 + 8); ctx.lineTo(x + w, y1 + 8); ctx.stroke();
      ctx.lineWidth = 11;
      ctx.strokeStyle = th.groundTop;
      ctx.beginPath(); ctx.moveTo(x, y0 + 5); ctx.lineTo(x + w, y1 + 5); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = U.rgba('#ffffff', 0.22);
      ctx.beginPath(); ctx.moveTo(x, y0 + 2); ctx.lineTo(x + w, y1 + 2); ctx.stroke();
      ctx.restore();
    }
  }

  G.LevelPlay = LevelPlay;

  /* ============================================================
     מסך בחירת פרקים
     ============================================================ */
  const CARDS = [
    { step: 1, chapter: 1, title: 'המרדף', sub: 'רדיפה אחרי אגמן', theme: 'greenhill', icon: 'run' },
    { step: 3, chapter: 2, title: 'גבעות ירוקות', sub: 'שלב 1', theme: 'greenhill', icon: 'zone' },
    { step: 4, chapter: 2, title: 'מפעל אגמן', sub: 'שלב 2', theme: 'factory', icon: 'zone' },
    { step: 6, chapter: 3, title: 'מרוץ העננים', sub: 'מסלול 1', theme: 'skyzone', icon: 'race' },
    { step: 7, chapter: 3, title: 'מרוץ הגבעות', sub: 'מסלול 2', theme: 'greenhill', icon: 'race' },
    { step: 9, chapter: 4, title: 'יער הלחש', sub: 'טיילס ונאקלס', theme: 'forest', icon: 'save' },
    { step: 10, chapter: 4, title: 'פסגת הקרח', sub: 'איימי וקרים', theme: 'ice', icon: 'save' },
    { step: 11, chapter: 4, title: 'הר האש', sub: 'סילבר ושאדו', theme: 'lava', icon: 'save' },
    { step: 13, chapter: 5, title: 'קרב הסיום', sub: 'נגד אגמן', theme: 'space', icon: 'boss' },
    { step: 18, chapter: 1, camp: 2, title: 'ניו־יוק סיטי', sub: 'הרסיס של ניין', theme: 'newyoke', icon: 'zone' },
    { step: 20, chapter: 2, camp: 2, title: 'מרוץ הפיראטים', sub: 'הרסיס של דרד', theme: 'noplace', icon: 'race' },
    { step: 22, chapter: 3, camp: 2, title: 'מבוך הג׳ונגל', sub: 'הרסיס של ת׳ורן', theme: 'boscage', icon: 'save' },
    { step: 25, chapter: 4, camp: 2, title: 'מועצת הכאוס', sub: 'שלושה אגמנים', theme: 'newyoke', icon: 'boss' }
  ];

  G.Engine_addChapters = function () {
    G.Engine.add('chapters', {
      canPause: false,
      needsTouch: false,
      sel: 0,
      enter() {
        this.t = 0;
        G.Audio.music('title');
        const prog = G.Save.data.progress;
        this.sel = 0;
        for (let i = 0; i < CARDS.length; i++) if (CARDS[i].step <= prog) this.sel = i;
      },
      update(dt) {
        this.t += dt;
        const cols = 4;
        if (G.Input.pressed('right')) { this.sel = Math.max(0, this.sel - 1); G.Audio.sfx('move'); }
        if (G.Input.pressed('left')) { this.sel = Math.min(CARDS.length - 1, this.sel + 1); G.Audio.sfx('move'); }
        if (G.Input.pressed('down')) { this.sel = Math.min(CARDS.length - 1, this.sel + cols); G.Audio.sfx('move'); }
        if (G.Input.pressed('up')) { this.sel = Math.max(0, this.sel - cols); G.Audio.sfx('move'); }

        if (G.Input.tap) {
          const hit = this.hitTest(G.Input.tap.x, G.Input.tap.y);
          if (hit === 'back') { G.Audio.sfx('back'); G.Engine.go('title'); return; }
          if (hit === 'chars') { G.Audio.sfx('select'); G.Engine.go('charselect', { from: 'chapters' }); return; }
          if (hit != null) {
            if (hit === this.sel) { this.choose(); return; }
            this.sel = hit; G.Audio.sfx('move');
          }
        }
        if (G.Input.pressed('charsel')) { G.Audio.sfx('select'); G.Engine.go('charselect', { from: 'chapters' }); return; }
        if (G.Input.pressed('confirm') || G.Input.pressed('jump')) this.choose();
        if (G.Input.pressed('pause')) { G.Audio.sfx('back'); G.Engine.go('title'); }
      },
      choose() {
        const c = CARDS[this.sel];
        if (c.step > G.Save.data.progress) { G.Audio.sfx('back'); return; }
        G.Audio.sfx('select');
        G.startStep(c.step);
      },
      cardRect(i) {
        const cols = 4, cw = 196, ch = 84, gx = 12, gy = 12;
        const col = i % cols, row = Math.floor(i / cols);
        const totalW = cols * cw + (cols - 1) * gx;
        const x0 = (G.W - totalW) / 2;
        return { x: x0 + (cols - 1 - col) * (cw + gx), y: 96 + row * (ch + gy), w: cw, h: ch };
      },
      hitTest(x, y) {
        if (x > G.W - 130 && y < 60) return 'back';
        if (y > 470 && y < 530 && x > G.W - 420 && x < G.W - 180) return 'chars';
        for (let i = 0; i < CARDS.length; i++) {
          const r = this.cardRect(i);
          if (U.pointInRect(x, y, r)) return i;
        }
        return null;
      },
      draw(ctx) {
        const t = this.t;
        G.BG.draw(ctx, CARDS[this.sel].theme, t * 22, 0, t);
        ctx.fillStyle = 'rgba(6,10,32,.62)';
        ctx.fillRect(0, 0, G.W, G.H);

        U.text(ctx, 'בחרו שלב', G.W / 2, 50, { size: 34, color: '#ffd447' });
        if (G.Save.data.shards > 0) {
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.globalAlpha = i < G.Save.data.shards ? 1 : 0.22;
            G.Art.shard(ctx, 120 + i * 40, 48, this.t + i, 0.62);
            ctx.restore();
          }
          U.text(ctx, 'רסיסים', 60, 48, { size: 13, color: '#c9a8ff' });
        }
        const prog = G.Save.data.progress;

        CARDS.forEach((c, i) => {
          const r = this.cardRect(i);
          const locked = c.step > prog;
          const done = c.step < prog;
          const on = i === this.sel;
          const lift = on ? Math.sin(t * 4) * 2 - 3 : 0;

          ctx.save();
          ctx.translate(0, lift);
          U.roundRect(ctx, r.x, r.y, r.w, r.h, 16);
          ctx.fillStyle = locked ? 'rgba(18,22,50,.85)' : 'rgba(24,34,88,.9)';
          ctx.fill();
          if (!locked) {
            ctx.save();
            U.roundRect(ctx, r.x, r.y, r.w, r.h, 16); ctx.clip();
            const th = G.THEMES[c.theme];
            const g = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
            g.addColorStop(0, U.rgba(th.sky[1], 0.55));
            g.addColorStop(1, U.rgba(th.midHill, 0.55));
            ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
            ctx.restore();
          }
          ctx.lineWidth = on ? 4 : 2.4;
          ctx.strokeStyle = on ? '#ffd447' : 'rgba(255,255,255,.25)';
          U.roundRect(ctx, r.x, r.y, r.w, r.h, 16); ctx.stroke();

          /* מספר פרק */
          const tagW = c.camp === 2 ? 104 : 36;
          U.roundRect(ctx, r.x + r.w - tagW - 8, r.y + 7, tagW, 22, 7);
          ctx.fillStyle = c.camp === 2 ? 'rgba(90,46,200,.75)' : 'rgba(10,14,36,.7)'; ctx.fill();
          U.text(ctx, (c.camp === 2 ? 'הרפתקה 2 · ' : '') + 'פרק ' + c.chapter, r.x + r.w - tagW / 2 - 8, r.y + 18,
            { size: 11, color: c.camp === 2 ? '#e6d4ff' : '#bcd0ff' });

          U.text(ctx, c.title, r.x + r.w - 14, r.y + 46, { size: 18, align: 'right', color: locked ? '#7f88b0' : '#ffffff' });
          U.text(ctx, c.sub, r.x + r.w - 14, r.y + 68, { size: 12, align: 'right', color: locked ? '#5f6890' : '#bcd0ff' });

          if (locked) {
            U.text(ctx, '🔒', r.x + 26, r.y + r.h / 2, { size: 24, shadow: false });
          } else if (done) {
            ctx.save();
            ctx.beginPath(); ctx.arc(r.x + 26, r.y + r.h / 2, 12, 0, 6.2832);
            ctx.fillStyle = '#2ecc71'; ctx.fill();
            ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(r.x + 20, r.y + r.h / 2); ctx.lineTo(r.x + 25, r.y + r.h / 2 + 5);
            ctx.lineTo(r.x + 33, r.y + r.h / 2 - 6); ctx.stroke();
            ctx.restore();
          } else {
            U.text(ctx, '▶', r.x + 26, r.y + r.h / 2, { size: 22, color: '#ffd447' });
          }

          /* מדליה במרוצים */
          const med = G.Save.data.medals['step' + c.step];
          if (med) G.Art.medal(ctx, r.x + 26, r.y + r.h - 20, med, 0.5);
          if (G.Save.hasStar(c.step)) {
            U.star(ctx, r.x + r.w - 24, r.y + r.h - 18, 5, 8, 3.5, 0);
            ctx.fillStyle = '#ffd447'; ctx.fill();
            ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(90,60,0,.6)'; ctx.stroke();
          }
          ctx.restore();
        });

        /* דמות נבחרת + מעבר למסך בחירת דמות */
        const y = 442;
        const cur = G.Save.activeCharacter();
        U.text(ctx, 'משחקים עם:', G.W - 30, y + 30, { size: 17, align: 'right', color: '#bcd0ff' });
        G.Art.char(ctx, cur, G.W - 150, y + 62, { t: this.t, scale: 0.62, facing: -1, anim: 'idle', shadow: false });
        U.text(ctx, G.CHARS[cur].name, G.W - 150, y + 76, { size: 15, color: '#ffd447' });
        const nUnlocked = G.Save.unlockedCount();
        G.UI.pill(ctx, G.W - 300, y + 46,
          nUnlocked > 1 ? 'החלפת דמות (' + nUnlocked + ')' : 'הצילו חברים כדי לשחק בהם',
          'rgba(10,14,36,.8)', nUnlocked > 1 ? '#8effc0' : '#8a95bd', 16);

        G.UI.pill(ctx, G.W - 68, 32, 'חזרה', 'rgba(10,14,36,.75)', '#fff', 16);
        U.text(ctx, 'חצים לבחירה · רווח להתחלה · C להחלפת דמות', 210, G.H - 22, { size: 15, color: '#9fb0e0' });
      }
    });
  };
})(window.G);
