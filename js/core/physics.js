/* ============================================================
   פיזיקה — עולם מוצק, מדרונות, ושחקן
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  /* ---------- העולם ---------- */
  class World {
    constructor() {
      this.solids = [];      /* {x,y,w,h,oneWay} */
      this.slopes = [];      /* {x,y0,y1,w} */
      this.movers = [];      /* פלטפורמות נעות */
      this.bounds = { x0: -1e6, x1: 1e6, y1: 1e6 };
    }

    box(x, y, w, h, oneWay) { const s = { x, y, w, h, oneWay: !!oneWay }; this.solids.push(s); return s; }

    /* מדרון: משטח מ-(x,y0) עד (x+w,y1) + גוף מוצק מתחת */
    slope(x, y0, y1, w, depth) {
      this.slopes.push({ x, y0, y1, w });
      const base = Math.max(y0, y1);
      this.box(x, base, w, (depth == null ? 400 : depth));
      return this.slopes[this.slopes.length - 1];
    }

    mover(o) {
      const m = Object.assign({
        x: 0, y: 0, w: 100, h: 22, ax: 0, ay: 0, period: 3, phase: 0,
        ox: 0, oy: 0, vx: 0, vy: 0, oneWay: false
      }, o);
      m.ox = m.x; m.oy = m.y;
      this.movers.push(m);
      return m;
    }

    updateMovers(dt, time) {
      for (const m of this.movers) {
        const px = m.x, py = m.y;
        const k = Math.sin((time / m.period + m.phase) * Math.PI * 2);
        m.x = m.ox + m.ax * k;
        m.y = m.oy + m.ay * k;
        m.vx = dt > 0 ? (m.x - px) / dt : 0;
        m.vy = dt > 0 ? (m.y - py) / dt : 0;
      }
    }

    allBoxes() {
      if (this._cacheLen !== this.solids.length) {
        this._cacheLen = this.solids.length;
      }
      return this.solids;
    }

    /* גובה הקרקע מתחת לנקודה (x,y). מחזיר Infinity אם אין */
    groundAt(x, y, maxDrop) {
      let best = Infinity;
      const limit = y + (maxDrop == null ? 1e6 : maxDrop);
      for (const s of this.solids) {
        if (x < s.x || x > s.x + s.w) continue;
        if (s.y >= y - 2 && s.y < best && s.y <= limit) best = s.y;
      }
      for (const sl of this.slopes) {
        if (x < sl.x || x > sl.x + sl.w) continue;
        const sy = sl.y0 + ((x - sl.x) / sl.w) * (sl.y1 - sl.y0);
        if (sy >= y - 2 && sy < best && sy <= limit) best = sy;
      }
      for (const m of this.movers) {
        if (x < m.x || x > m.x + m.w) continue;
        if (m.y >= y - 2 && m.y < best && m.y <= limit) best = m.y;
      }
      return best;
    }

    /* משטח מדרון בנקודה — Infinity אם אין */
    slopeAt(x) {
      let best = Infinity;
      for (const sl of this.slopes) {
        if (x < sl.x || x > sl.x + sl.w) continue;
        const sy = sl.y0 + ((x - sl.x) / sl.w) * (sl.y1 - sl.y0);
        if (sy < best) best = sy;
      }
      return best;
    }
  }

  /* ---------- השחקן ---------- */
  const P = {
    W: 26, H: 46,
    ACCEL: 1500, AIR_ACCEL: 1050, FRICTION: 1750, DECEL: 2600,
    MAX: 400, MAX_BOOST: 760,
    GRAV: 2150, GRAV_HOLD: 1650,
    JUMP: -720, JUMP_CUT: 0.66,
    COYOTE: 0.12, BUFFER: 0.15,
    MAX_FALL: 900
  };

  /* ============================================================
     מהלכי תקיפה — לכל דמות מהלך משלה
     melee: קופסת פגיעה לפני הדמות. shot: יורה קליע.
     ============================================================ */
  const ATTACKS = {
    homing:   { melee: true, dur: 0.30, cd: 0.40, reach: 46, h: 46, power: 1, home: 260, sfx: 'boost' },
    tailspin: { melee: true, dur: 0.34, cd: 0.44, reach: 44, h: 54, power: 1, both: true, sfx: 'jump' },
    punch:    { melee: true, dur: 0.24, cd: 0.38, reach: 50, h: 42, power: 2, lunge: 210, sfx: 'pop' },
    hammer:   { melee: true, dur: 0.34, cd: 0.50, reach: 58, h: 58, power: 2, knock: 360, sfx: 'pop' },
    psychic:  { melee: true, dur: 0.42, cd: 0.58, reach: 70, h: 64, power: 1, both: true, sfx: 'spring' },
    hookwhip: { melee: true, dur: 0.28, cd: 0.42, reach: 66, h: 36, power: 2, lunge: 150, sfx: 'spring' },
    vinewhip: { melee: true, dur: 0.32, cd: 0.44, reach: 62, h: 52, power: 1, both: true, sfx: 'spring' },
    chao:     { shot: 'chao',  dur: 0.30, cd: 0.72, power: 1, speed: 520, boomerang: true, sfx: 'jump' },
    spear:    { shot: 'spear', dur: 0.26, cd: 0.46, power: 1, speed: 700, sfx: 'boost' },
    bolt:     { shot: 'bolt',  dur: 0.26, cd: 0.44, power: 1, speed: 640, twin: true, sfx: 'boost' }
  };
  G.ATTACKS = ATTACKS;

  const SWING_COLOR = {
    homing: 'rgba(120,200,255,.75)', tailspin: 'rgba(255,200,120,.7)',
    punch: 'rgba(255,140,120,.75)',  hammer: 'rgba(255,120,170,.8)',
    psychic: 'rgba(140,240,255,.75)', hookwhip: 'rgba(255,220,150,.75)',
    vinewhip: 'rgba(150,235,110,.75)'
  };

  class Player {
    constructor(world, x, y, opt) {
      this.world = world;
      this.reset(x, y);
      this.opt = Object.assign({ autoRun: false, canRoll: true, invincible: false }, opt || {});
      this.rings = 0;
      this.deaths = 0;
    }

    reset(x, y) {
      this.x = x; this.y = y;
      this.vx = 0; this.vy = 0;
      this.grounded = false;
      this.facing = 1;
      this.state = 'stand';
      this.animT = 0;
      this.coyote = 0; this.buffer = 0;
      this.jumpHeld = false;
      this.noCut = false;
      this.invuln = 0;
      this.hurtT = 0;
      this.springT = 0;
      this.rollT = 0;
      this.boostT = 0;
      this.spin = 0;
      this.dashCharge = 0;
      this.dashing = 0;
      this.winT = 0;
      this.controlLock = 0;
      this.airUsed = false;
      this.hooks = 2;
      this.hookT = 0;
      this.atkT = 0;
      this.atkCool = 0;
      this.atkHit = null;      /* מי כבר נפגע מהמכה הזאת */
      this.shots = [];
      this.hoverT = 0;
      this.floatT = 0;
      this.gliding = false;
      this.hovering = false;
      this.shield = false;
      this.squash = 0;
      this.wasGrounded = false;
      this.stepT = 0;
      if (!this.trail) {
        this.trail = [];
        for (let i = 0; i < 4; i++) this.trail.push({ life: 0, x: 0, y: 0, f: 1, a: 0, st: 'stand', sp: 0 });
      }
      for (const g of this.trail) g.life = 0;
      this.trailHead = 0;
      this.onMover = null;
    }

    get box() { return { x: this.x - P.W / 2, y: this.y - P.H, w: P.W, h: P.H }; }
    get cx() { return this.x; }
    get cy() { return this.y - P.H / 2; }

    hurt(fromX) {
      if (this.invuln > 0 || this.opt.invincible || this.winT > 0) return false;
      if (this.shield) {
        this.shield = false;
        this.invuln = 1.5;
        this.controlLock = 0.2;
        this.vx = (this.x < fromX ? -1 : 1) * 160;
        this.vy = -260;
        this.grounded = false;
        this.noCut = true;
        G.Audio.sfx('break');
        G.Engine.shake(7, 0.24);
        G.Engine.particles.burst(this.x, this.y - 24, 22, {
          color: ['#8ef0ff', '#ffffff'], speedMax: 260, lifeMax: 0.7, g: 120
        });
        G.Engine.particles.popup(this.x, this.y - 62, 'המגן הציל אותך!', '#8ef0ff');
        return { lost: 0, shielded: true };
      }
      const lost = Math.min(this.rings, 24);
      this.rings -= lost;
      this.invuln = 1.7;
      this.hurtT = 0.55;
      this.controlLock = 0.34;
      this.state = 'hurt';
      this.vx = (this.x < fromX ? -1 : 1) * 210;
      this.vy = -330;
      this.grounded = false;
      G.Audio.sfx('hurt');
      G.Engine.shake(9, 0.28);
      return { lost };
    }

    bounce(power) {
      this.vy = -(power || 620);
      this.grounded = false;
      this.jumpHeld = false;
      this.noCut = true;          /* קפיצת קפיץ אף פעם לא נקטעת */
      this.springT = 0.35;
      this.state = 'roll';
    }

    /* ------------- עדכון ------------- */
    update(dt, input) {
      if (dt <= 0) return;
      const w = this.world;
      this.animT += dt;
      if (this.invuln > 0) this.invuln -= dt;
      if (this.hurtT > 0) this.hurtT -= dt;
      if (this.springT > 0) this.springT -= dt;
      if (this.boostT > 0) this.boostT -= dt;
      if (this.controlLock > 0) this.controlLock -= dt;
      if (this.winT > 0) this.winT += dt * 0;

      const locked = this.controlLock > 0 || this.winT > 0;
      let dir = locked ? 0 : (input ? input.dirX : 0);
      const down = !locked && input && input.down('down');
      const jumpDown = !locked && input && input.jumpDown;
      let jumpPress = !locked && input && input.jumpPressed();

      if (this.opt.autoRun && !locked) dir = 1;

      /* ----- ספין־דאש ----- */
      if (this.opt.canRoll && this.opt.ability === 'spinDash' && this.grounded && down && Math.abs(this.vx) < 40 && !this.dashing) {
        if (jumpPress) {
          this.dashCharge = Math.min(1, this.dashCharge + 0.34);
          G.Audio.sfx('blip');
          G.Engine.particles.burst(this.x - this.facing * 12, this.y - 8, 6, {
            color: ['#ffd447', '#fff'], speedMax: 150, lifeMax: 0.4, g: 200,
            angle: this.facing > 0 ? Math.PI : 0, spread: 0.8
          });
        }
        this.state = 'roll';
        this.spin += dt * (22 + this.dashCharge * 45) * this.facing;
        if (this.dashCharge > 0) this.dashCharge = Math.max(0, this.dashCharge - dt * 0.32);
      } else if (this.dashCharge > 0 && this.grounded && !down) {
        this.vx = this.facing * (430 + this.dashCharge * 380);
        this.dashCharge = 0;
        this.dashing = 0.45;
        G.Audio.sfx('boost');
        G.Engine.particles.burst(this.x, this.y - 8, 16, {
          color: ['#ffffff', '#cfe8ff'], speedMax: 260, lifeMax: 0.5, g: 240,
          angle: this.facing > 0 ? Math.PI : 0, spread: 0.7
        });
      } else {
        this.dashCharge = 0;
      }
      if (this.dashing > 0) this.dashing -= dt;

      const maxSpd = this.opt.maxSpeed || (this.boostT > 0 ? P.MAX_BOOST : P.MAX);
      const rolling = this.opt.canRoll && this.grounded && down && Math.abs(this.vx) > 80;

      /* ----- תנועה אופקית ----- */
      if (!this.dashCharge) {
        if (dir !== 0 && !rolling && this.dashing > 0 && Math.abs(this.vx) > maxSpd) {
          /* בזמן זינוק שומרים על המהירות הגבוהה */
          this.facing = dir;
        } else if (dir !== 0 && !rolling) {
          const a = this.grounded ? P.ACCEL : P.AIR_ACCEL;
          if (U.sign(this.vx) === -dir && Math.abs(this.vx) > 30) {
            this.vx = U.approach(this.vx, dir * maxSpd, P.DECEL * dt);
            if (this.grounded && Math.abs(this.vx) > 150) {
              this.state = 'skid';
              if (Math.random() < 0.5) G.Engine.particles.dust(this.x, this.y, -dir);
            }
          } else {
            this.vx = U.approach(this.vx, dir * maxSpd, a * dt);
          }
          this.facing = dir;
        } else {
          const f = rolling ? P.FRICTION * 0.22 : (this.grounded ? P.FRICTION : P.FRICTION * 0.12);
          this.vx = U.approach(this.vx, 0, f * dt);
        }
      }
      if (Math.abs(this.vx) > maxSpd * 1.02 && this.dashing <= 0 && this.boostT <= 0 && !this.opt.maxSpeed) {
        this.vx = U.approach(this.vx, U.sign(this.vx) * maxSpd, 500 * dt);
      }

      /* ----- קפיצה ----- */
      if (this.grounded) this.coyote = P.COYOTE; else this.coyote -= dt;
      if (jumpPress) this.buffer = P.BUFFER; else this.buffer -= dt;

      if (this.buffer > 0 && this.coyote > 0 && !this.dashCharge) {
        this.vy = P.JUMP;
        this.grounded = false;
        this.coyote = 0; this.buffer = 0;
        jumpPress = false;          /* הקפיצה צרכה את הלחיצה — היכולת האווירית לא תגנוב אותה */
        this.squash = -0.30;
        this.jumpHeld = true;
        this.noCut = false;
        this.state = 'jump';
        G.Audio.sfx('jump');
        G.Engine.particles.burst(this.x, this.y, 7, {
          kind: 'puff', color: 'rgba(255,255,255,.55)', speedMax: 110,
          lifeMax: 0.4, sizeMin: 3, sizeMax: 7, g: 120, angle: -Math.PI / 2, spread: 1.2
        });
      }
      if (!jumpDown) this.jumpHeld = false;
      if (!this.jumpHeld && !this.noCut && this.vy < P.JUMP * P.JUMP_CUT) this.vy = P.JUMP * P.JUMP_CUT;
      if (this.grounded || this.vy >= 0) this.noCut = false;

      /* ---------- יכולות מיוחדות לכל דמות ---------- */
      const ab = this.opt.ability;
      this.gliding = false;
      this.hovering = false;
      if (this.grounded) { this.airUsed = false; this.hoverT = 1.5; this.floatT = 0; this.hooks = 2; }

      if (!this.grounded && !locked && ab) {
        if (ab === 'doubleJump' && jumpPress && !this.airUsed && this.coyote <= 0) {
          this.airUsed = true;
          this.vy = P.JUMP * 0.90;
          this.jumpHeld = true; this.noCut = false;
          G.Audio.sfx('jump');
          G.Engine.particles.burst(this.x, this.y - 10, 12, {
            kind: 'star', color: ['#ffffff', '#ffd447'], speedMax: 190, lifeMax: 0.5, g: 200
          });
        } else if (ab === 'airDash' && jumpPress && !this.airUsed) {
          this.airUsed = true;
          this.vx = this.facing * 820;
          this.vy = 0;
          this.dashing = 0.32;
          G.Audio.sfx('boost');
          G.Engine.shake(5, 0.18);
          for (let i = 0; i < 10; i++) {
            G.Engine.particles.speedLine(this.x - this.facing * i * 14, this.y - 12 - i * 2, this.facing, 34);
          }
        } else if (ab === 'rocket' && jumpPress && !this.airUsed) {
          this.airUsed = true;
          this.vy = P.JUMP * 1.15;
          this.jumpHeld = true; this.noCut = false;
          G.Audio.sfx('boost');
          G.Engine.shake(4, 0.16);
          G.Engine.particles.burst(this.x, this.y - 6, 16, {
            color: ['#ffb04a', '#ffe36a', '#ffffff'], speedMax: 240, lifeMax: 0.6,
            g: 180, angle: Math.PI / 2, spread: 0.8
          });
        } else if (ab === 'vine' && jumpPress && !this.airUsed) {
          this.airUsed = true;
          this.vy = P.JUMP * 0.82;
          this.vx = this.facing * Math.max(Math.abs(this.vx), 470);
          this.jumpHeld = true; this.noCut = false;
          G.Audio.sfx('spring');
          G.Engine.particles.burst(this.x, this.y - 20, 14, {
            kind: 'star', color: ['#a8e05a', '#7fc94e', '#ffffff'], speedMax: 220, lifeMax: 0.6, g: 200
          });
        } else if (ab === 'grapple' && jumpPress && this.hooks > 0) {
          /* וו־אחיזה של קפטן דרד — נזרק באלכסון, ואפשר פעמיים באוויר */
          this.hooks--;
          this.vy = P.JUMP * 0.72;
          this.vx = this.facing * Math.max(Math.abs(this.vx), 445);
          this.hookT = 0.28;
          this.jumpHeld = true; this.noCut = false;
          G.Audio.sfx('spring');
          G.Engine.particles.burst(this.x + this.facing * 22, this.y - 26, 10, {
            kind: 'star', color: ['#ffd447', '#f4ead6', '#ffffff'], speedMax: 200, lifeMax: 0.5, g: 220
          });
        } else if (ab === 'float' && jumpPress && !this.airUsed) {
          this.airUsed = true;
          this.floatT = 1.15;
          G.Audio.sfx('spring');
        }

        if (this.floatT > 0) {
          this.floatT -= dt;
          this.vy = -6;
          this.hovering = true;
          if (Math.random() < dt * 24) {
            G.Engine.particles.sparkle(this.x + U.rand(-16, 16), this.y - U.rand(6, 44), '#8ef0ff', 1);
          }
        } else if (ab === 'hover' && jumpDown && this.vy > 30 && this.hoverT > 0) {
          this.hoverT -= dt;
          this.vy = Math.min(this.vy, 70);
          this.hovering = true;
          if (Math.random() < dt * 20) G.Engine.particles.dust(this.x, this.y, 0);
        } else if (ab === 'glide' && jumpDown && this.vy > 30) {
          this.vy = Math.min(this.vy, 135);
          this.vx = U.approach(this.vx, this.facing * 360, 700 * dt);
          this.gliding = true;
        } else if (ab === 'slowFall' && jumpDown && this.vy > 30) {
          this.vy = Math.min(this.vy, 105);
          this.hovering = true;
        }
      }

      if (this.hookT > 0) this.hookT -= dt;

      /* ----- תקיפה ----- */
      this.updateAttack(dt, locked ? null : input);

      /* ----- כבידה ----- */
      const g = (this.jumpHeld && this.vy < 0) ? P.GRAV_HOLD : P.GRAV;
      this.vy = Math.min(this.vy + g * dt, P.MAX_FALL);

      /* ----- תזוזה ----- */
      const vyBefore = this.vy;
      const wasG = this.grounded;
      this.moveX(this.vx * dt);
      this.moveY(this.vy * dt);

      /* ----- קרקע ומדרונות ----- */
      this.snapGround(dt);

      /* ----- מעיכה ומתיחה ----- */
      if (this.grounded && !wasG && vyBefore > 240) {
        this.squash = Math.min(0.5, vyBefore / 1500);
        G.Engine.particles.burst(this.x, this.y, Math.min(10, 3 + vyBefore / 140), {
          kind: 'puff', color: 'rgba(255,255,255,.6)', speedMax: 130, lifeMax: 0.4,
          sizeMin: 3, sizeMax: 8, g: 100, angle: -Math.PI / 2, spread: 1.5
        });
        if (vyBefore > 560) { G.Audio.sfx('thud'); G.Engine.shake(3.5, 0.14); }
      } else if (!this.grounded && this.vy < -300) {
        this.squash = Math.max(this.squash, -0.22);
      }
      this.squash = U.approach(this.squash, 0, dt * 3.4);
      this.wasGrounded = this.grounded;

      /* ----- צעדים ----- */
      const spd0 = Math.abs(this.vx);
      if (this.grounded && spd0 > 60 && this.state !== 'roll') {
        this.stepT -= dt;
        if (this.stepT <= 0) {
          this.stepT = U.clamp(52 / Math.max(60, spd0), 0.07, 0.4);
          G.Audio.sfx('step');
        }
      } else this.stepT = 0;

      /* ----- שובל תנועה במהירות גבוהה ----- */
      if (spd0 > 430) {
        const g = this.trail[this.trailHead];
        this.trailHead = (this.trailHead + 1) % this.trail.length;
        g.x = this.x; g.y = this.y; g.f = this.facing; g.a = this.animT;
        g.st = this.state; g.sp = this.spin; g.life = 0.19;
      }
      for (let i = 0; i < this.trail.length; i++) {
        if (this.trail[i].life > 0) this.trail[i].life -= dt;
      }

      /* ----- גבולות ----- */
      if (this.x < w.bounds.x0 + P.W / 2) { this.x = w.bounds.x0 + P.W / 2; if (this.vx < 0) this.vx = 0; }
      if (this.x > w.bounds.x1 - P.W / 2) { this.x = w.bounds.x1 - P.W / 2; if (this.vx > 0) this.vx = 0; }

      /* ----- מצב אנימציה ----- */
      this.updateState(dt, dir, rolling, down);

      /* ----- אפקטים ----- */
      if (this.grounded && Math.abs(this.vx) > 300 && Math.random() < dt * 30) {
        G.Engine.particles.dust(this.x - this.facing * 8, this.y, this.facing);
      }
      if (Math.abs(this.vx) > 560 && Math.random() < dt * 26) {
        G.Engine.particles.speedLine(this.x + U.rand(-30, 30), this.y - U.rand(6, 42), this.facing);
      }
    }

    updateState(dt, dir, rolling, down) {
      const sp = Math.abs(this.vx);
      if (this.winT > 0) { this.state = 'win'; return; }
      if (this.hurtT > 0) { this.state = 'hurt'; return; }
      if (this.dashCharge > 0) { this.state = 'roll'; return; }
      if (!this.grounded) {
        if (this.gliding || this.hovering) { this.state = 'fall'; return; }
        this.state = 'roll';
        this.spin += dt * (16 + sp * 0.05) * (this.vx >= 0 ? 1 : -1);
        return;
      }
      if (rolling || this.dashing > 0) {
        this.state = 'roll';
        this.spin += dt * (14 + sp * 0.06) * U.sign(this.vx || this.facing);
        return;
      }
      if (this.state === 'skid' && sp > 150 && dir !== 0 && U.sign(this.vx) !== dir) return;
      if (sp > 250) this.state = 'run';
      else if (sp > 20) this.state = 'walk';
      else this.state = 'stand';
    }

    moveX(dx) {
      if (dx === 0) return;
      this.x += dx;
      const b = this.box;
      for (const s of this.world.solids) {
        if (s.oneWay) continue;
        if (!U.aabb(b, s)) continue;
        /* התעלם ממכשולים שהם למעשה מדרון שאפשר לעלות עליו */
        const foot = this.y;
        if (s.y < foot && foot - s.y <= 15) continue;
        if (dx > 0) { this.x = s.x - P.W / 2; }
        else { this.x = s.x + s.w + P.W / 2; }
        this.vx = 0;
        break;
      }
    }

    moveY(dy) {
      const prevBottom = this.y;
      this.y += dy;
      const b = this.box;
      this.onMover = null;

      for (const s of this.world.solids) {
        if (!U.aabb(b, s)) continue;
        if (s.oneWay) {
          if (dy <= 0 || prevBottom > s.y + 8) continue;
          this.y = s.y; this.vy = 0; this.grounded = true;
          return;
        }
        if (dy > 0) {
          if (prevBottom <= s.y + 10) { this.y = s.y; this.vy = 0; this.grounded = true; }
        } else {
          if (prevBottom - P.H >= s.y + s.h - 10) { this.y = s.y + s.h + P.H; this.vy = 40; }
        }
        return;
      }

      /* פלטפורמות נעות */
      for (const m of this.world.movers) {
        const mb = { x: m.x, y: m.y, w: m.w, h: m.h };
        if (!U.aabb(this.box, mb)) continue;
        if (dy >= 0 && prevBottom <= m.y + 12) {
          this.y = m.y; this.vy = 0; this.grounded = true;
          this.onMover = m;
          this.x += m.vx * (G.Engine.dt || 0);
          return;
        }
      }
    }

    snapGround(dt) {
      const w = this.world;
      /* משטח מדרון */
      const sy = w.slopeAt(this.x);
      if (sy !== Infinity) {
        if (this.vy >= 0 && this.y >= sy - 14 && this.y <= sy + 26) {
          this.y = sy; this.vy = 0; this.grounded = true;
          return;
        }
      }
      if (!this.grounded) return;
      /* בדוק אם עדיין יש קרקע מתחת */
      const gy = w.groundAt(this.x, this.y - 4, 12);
      if (gy === Infinity) {
        this.grounded = false;
      } else if (Math.abs(gy - this.y) < 12) {
        this.y = gy;
      }
    }

    /* ------------- תקיפה ------------- */
    updateAttack(dt, input) {
      if (this.atkCool > 0) this.atkCool -= dt;
      if (this.atkT > 0) {
        this.atkT -= dt;
        if (this.atkT <= 0) this.atkHit = null;
      }
      const key = this.opt.attack;
      if (key && input && input.attackPressed && input.attackPressed() &&
          this.atkCool <= 0 && this.hurtT <= 0) {
        this.startAttack();
      }
      this.updateShots(dt);
    }

    startAttack() {
      const a = ATTACKS[this.opt.attack];
      if (!a) return;
      this.atkT = a.dur;
      this.atkCool = a.cd;
      this.atkHit = [];
      G.Audio.sfx(a.sfx || 'pop');

      if (a.shot) {
        const sx = this.x + this.facing * 16, sy = this.y - 30;
        const n = a.twin ? 2 : 1;
        for (let i = 0; i < n; i++) {
          this.shots.push({
            kind: a.shot, x: sx, y: sy + (a.twin ? (i ? 9 : -9) : 0),
            vx: this.facing * a.speed, vy: 0, t: 0, life: a.boomerang ? 1.1 : 0.85,
            power: a.power, back: false, boomerang: !!a.boomerang, from: this.x, hit: []
          });
        }
        G.Engine.particles.burst(sx, sy, 5, {
          kind: 'star', color: ['#ffffff', '#8ef0ff'], speedMax: 120, lifeMax: 0.3, g: 0
        });
        return;
      }
      /* מכת נגיחה — קפיצה קטנה קדימה נותנת משקל למכה */
      if (a.lunge && Math.abs(this.vx) < a.lunge) this.vx = this.facing * a.lunge;
      if (a.home) {
        const f = this.opt.findTarget;
        const tgt = f ? f(this.x, this.y, a.home) : null;
        if (tgt) {
          const dx = tgt.x - this.x, dy = (tgt.y - 20) - (this.y - 24);
          const d = Math.max(24, Math.hypot(dx, dy));
          this.vx = (dx / d) * 640;
          this.vy = (dy / d) * 640;
          this.noCut = true;
          this.facing = dx >= 0 ? 1 : -1;
          this.spin = (this.spin || 0) + 0.1;
          G.Engine.shake(3, 0.12);
        } else if (!this.grounded) {
          this.vx = this.facing * Math.max(Math.abs(this.vx), 430);
        }
      }
      G.Engine.particles.burst(this.x + this.facing * 20, this.y - 26, 6, {
        kind: 'puff', color: 'rgba(255,255,255,.5)', speedMax: 140, lifeMax: 0.28,
        sizeMin: 3, sizeMax: 7, g: 0, angle: this.facing > 0 ? 0 : Math.PI, spread: 0.9
      });
    }

    /* קופסת הפגיעה של המכה כרגע, או null */
    attackBox() {
      const a = ATTACKS[this.opt.attack];
      if (!a || !a.melee || this.atkT <= 0) return null;
      const w = a.reach, h = a.h;
      if (a.both) return { x: this.x - w, y: this.y - h - 2, w: w * 2, h };
      return { x: this.facing > 0 ? this.x - 8 : this.x + 8 - w, y: this.y - h - 2, w, h };
    }

    attackPower() {
      const a = ATTACKS[this.opt.attack];
      return a ? (a.power || 1) : 1;
    }

    attackKnock() {
      const a = ATTACKS[this.opt.attack];
      return a && a.knock ? a.knock : 200;
    }

    updateShots(dt) {
      const S = this.shots;
      for (let i = S.length - 1; i >= 0; i--) {
        const sh = S[i];
        sh.t += dt;
        sh.life -= dt;
        if (sh.boomerang) {
          /* צ׳יז טס קדימה, מסתובב וחוזר */
          const turn = sh.life < 0.62;
          if (turn && !sh.back) { sh.back = true; sh.vx = -sh.vx * 0.85; }
          sh.y += Math.sin(sh.t * 16) * 34 * dt;
        }
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        if (sh.life <= 0 || Math.abs(sh.x - sh.from) > 620) S.splice(i, 1);
      }
    }

    drawShots(ctx, t) {
      for (const sh of this.shots) {
        G.Art.shot(ctx, sh.kind, sh.x, sh.y, sh.t, sh.vx < 0 ? -1 : 1);
      }
    }

    /* ------------- ציור ------------- */
    draw(ctx, t) {
      /* שובל תנועה */
      if (this.invuln <= 0) {
        ctx.save();
        for (const g of this.trail) {
          if (g.life <= 0) continue;
          ctx.globalAlpha = 0.16 * (g.life / 0.19);
          const a2 = g.st === 'stand' ? 'idle' : g.st;
          G.Art.char(ctx, this.opt.charId || 'sonic', g.x, g.y, {
            t: g.a, anim: (a2 === 'roll' || a2 === 'jump') ? 'roll' : a2,
            facing: g.f, spin: g.sp,
            scale: this.opt.scale || 1, shadow: false, ghost: true
          });
        }
        ctx.restore();
      }
      if (this.invuln > 0 && Math.floor(this.invuln * 22) % 2 === 0) return;

      /* חבל הוו של קפטן דרד — נזרק קדימה ומעלה ונמתח לרגע */
      if (this.hookT > 0) {
        const k = this.hookT / 0.28;
        const len = 78 * (1 - k) + 26;
        const hx = this.x + this.facing * len, hy = this.y - 26 - len * 0.55;
        ctx.save();
        ctx.globalAlpha = 0.35 + k * 0.55;
        ctx.strokeStyle = '#e8d8b0'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(this.x + this.facing * 6, this.y - 28);
        ctx.quadraticCurveTo(this.x + this.facing * len * 0.6, this.y - 26 - len * 0.16, hx, hy);
        ctx.stroke();
        ctx.strokeStyle = '#b8b4c8'; ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(hx, hy, 6.4, this.facing > 0 ? 0.5 : 2.0, this.facing > 0 ? 4.4 : 5.9);
        ctx.stroke();
        ctx.restore();
      }

      /* קשת המכה — מתחת לדמות כדי שהיא תישאר קריאה */
      const aDef = this.opt.attack ? ATTACKS[this.opt.attack] : null;
      if (aDef && aDef.melee && this.atkT > 0) {
        const k = 1 - this.atkT / aDef.dur;
        G.Art.swing(ctx, this.x, this.y - 28, k, aDef.reach + 10, aDef.h,
          this.facing, SWING_COLOR[this.opt.attack] || 'rgba(255,255,255,.6)', aDef.both);
      }
      this.drawShots(ctx, t);

      const anim = this.state === 'stand' ? 'idle' : this.state === 'win' ? 'idle' : this.state;
      G.Art.char(ctx, this.opt.charId || 'sonic', this.x, this.y, {
        t: this.animT,
        anim: (anim === 'roll' || anim === 'jump') ? 'roll' : anim,
        facing: this.facing,
        speed: Math.abs(this.vx),
        spin: this.spin,
        scale: this.opt.scale || 1,
        squash: this.squash,
        fly: (this.hovering || this.gliding) ? this.opt.ability : null,
        atk: this.atkT > 0 ? this.opt.attack : null,
        hammer: this.atkT > 0 && (this.opt.charId === 'amy' || this.opt.charId === 'thorn'),
        atkK: this.atkT > 0 ? 1 - this.atkT / (ATTACKS[this.opt.attack].dur) : 0,
        armUp: this.state === 'win',
        smile: this.state === 'win' ? 'big' : null,
        shadowA: this.grounded ? 0.24 : 0.12
      });
      if (this.shield) {
        ctx.save();
        const r = 30 + Math.sin(t * 5) * 1.6;
        const g = ctx.createRadialGradient(this.x, this.y - 26, r * 0.5, this.x, this.y - 26, r);
        g.addColorStop(0, 'rgba(140,235,255,0.03)');
        g.addColorStop(0.75, 'rgba(140,235,255,0.22)');
        g.addColorStop(1, 'rgba(200,250,255,0.55)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(this.x, this.y - 26, r, 0, 6.2832); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(190,245,255,.75)';
        ctx.beginPath(); ctx.arc(this.x, this.y - 26, r, 0, 6.2832); ctx.stroke();
        ctx.restore();
      }
      if (this.dashCharge > 0) {
        ctx.save();
        ctx.globalAlpha = 0.55;
        G.UI.bar(ctx, this.x - 24, this.y - 66, 48, 8, this.dashCharge, '#ffd447', '#ff5a2e');
        ctx.restore();
      }
    }
  }

  G.World = World;
  G.Player = Player;
  G.P = P;
})(window.G);
