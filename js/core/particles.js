/* ============================================================
   מערכת חלקיקים — ניצוצות, אבק, פיצוצים, מספרים מרחפים
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const MAX = 700;

  class Particles {
    constructor() {
      this.pool = new Array(MAX);
      for (let i = 0; i < MAX; i++) this.pool[i] = { alive: false };
      this.head = 0;
    }

    clear() { for (let i = 0; i < MAX; i++) this.pool[i].alive = false; }

    _get() {
      for (let n = 0; n < MAX; n++) {
        const i = (this.head + n) % MAX;
        if (!this.pool[i].alive) { this.head = (i + 1) % MAX; return this.pool[i]; }
      }
      this.head = (this.head + 1) % MAX;
      return this.pool[this.head];
    }

    spawn(o) {
      const p = this._get();
      p.alive = true;
      p.kind = o.kind || 'dot';
      p.x = o.x; p.y = o.y;
      p.vx = o.vx || 0; p.vy = o.vy || 0;
      p.g = o.g == null ? 0 : o.g;
      p.drag = o.drag == null ? 1 : o.drag;
      p.life = p.maxLife = o.life || 0.6;
      p.size = o.size || 4;
      p.size2 = o.size2 == null ? 0 : o.size2;
      p.color = o.color || '#fff';
      p.color2 = o.color2 || null;
      p.rot = o.rot || 0;
      p.spin = o.spin || 0;
      p.text = o.text || null;
      p.fade = o.fade == null ? true : o.fade;
      p.layer = o.layer || 0;
      return p;
    }

    /* ------- פריסטים ------- */
    burst(x, y, n, opt) {
      opt = opt || {};
      for (let i = 0; i < n; i++) {
        const a = opt.angle != null ? opt.angle + U.rand(-(opt.spread || 1), opt.spread || 1)
                                    : U.rand(0, Math.PI * 2);
        const sp = U.rand(opt.speedMin || 40, opt.speedMax || 180);
        this.spawn({
          kind: opt.kind || 'dot',
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          g: opt.g == null ? 420 : opt.g,
          drag: opt.drag == null ? 0.96 : opt.drag,
          life: U.rand(opt.lifeMin || 0.3, opt.lifeMax || 0.7),
          size: U.rand(opt.sizeMin || 2, opt.sizeMax || 5),
          color: Array.isArray(opt.color) ? U.pick(opt.color) : (opt.color || '#ffd447'),
          spin: U.rand(-8, 8), layer: opt.layer || 0
        });
      }
    }

    sparkle(x, y, color, n) {
      for (let i = 0; i < (n || 5); i++) {
        this.spawn({
          kind: 'star', x: x + U.rand(-8, 8), y: y + U.rand(-8, 8),
          vx: U.rand(-30, 30), vy: U.rand(-60, -10), g: 40, drag: 0.94,
          life: U.rand(0.35, 0.8), size: U.rand(3, 7),
          color: color || '#fff6b0', spin: U.rand(-6, 6)
        });
      }
    }

    dust(x, y, dir) {
      this.spawn({
        kind: 'puff', x, y,
        vx: -dir * U.rand(30, 110) + U.rand(-15, 15), vy: U.rand(-50, -8),
        g: 60, drag: 0.90, life: U.rand(0.25, 0.5),
        size: U.rand(4, 9), size2: U.rand(10, 20),
        color: 'rgba(255,255,255,0.62)'
      });
    }

    smoke(x, y, color) {
      this.spawn({
        kind: 'puff', x, y, vx: U.rand(-20, 20), vy: U.rand(-40, -14),
        g: -12, drag: 0.94, life: U.rand(0.5, 1.0),
        size: U.rand(6, 12), size2: U.rand(18, 34),
        color: color || 'rgba(70,70,80,0.45)'
      });
    }

    ringPop(x, y) {
      this.spawn({ kind: 'ringflash', x, y, life: 0.35, size: 10, size2: 40, color: '#ffe98a', g: 0 });
      this.sparkle(x, y, '#ffe98a', 4);
    }

    popup(x, y, text, color) {
      this.spawn({
        kind: 'text', x, y, vx: 0, vy: -46, g: 30, drag: 0.98,
        life: 0.95, size: 20, color: color || '#fff', text
      });
    }

    speedLine(x, y, dir, len) {
      this.spawn({
        kind: 'line', x, y, vx: -dir * U.rand(500, 900), vy: 0, g: 0, drag: 0.99,
        life: U.rand(0.14, 0.3), size: len || U.rand(20, 60),
        color: 'rgba(255,255,255,0.5)'
      });
    }

    update(dt) {
      for (let i = 0; i < MAX; i++) {
        const p = this.pool[i];
        if (!p.alive) continue;
        p.life -= dt;
        if (p.life <= 0) { p.alive = false; continue; }
        p.vy += p.g * dt;
        p.vx *= Math.pow(p.drag, dt * 60);
        p.vy *= Math.pow(p.drag, dt * 60);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;
      }
    }

    draw(ctx, layer) {
      layer = layer || 0;
      for (let i = 0; i < MAX; i++) {
        const p = this.pool[i];
        if (!p.alive || (p.layer || 0) !== layer) continue;
        const k = p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = p.fade ? Math.min(1, k * 1.6) : 1;

        switch (p.kind) {
          case 'dot':
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + k * 0.6), 0, 6.2832); ctx.fill();
            break;
          case 'square':
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            break;
          case 'star':
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            U.star(ctx, 0, 0, 4, p.size * (0.3 + k * 0.7), p.size * 0.3 * k, 0);
            ctx.fill();
            break;
          case 'puff': {
            const r = U.lerp(p.size2, p.size, k);
            ctx.fillStyle = p.color;
            ctx.globalAlpha *= 0.75;
            ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.fill();
            break;
          }
          case 'ringflash': {
            const r = U.lerp(p.size2, p.size, k);
            ctx.strokeStyle = p.color; ctx.lineWidth = 3 * k + 1;
            ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.2832); ctx.stroke();
            break;
          }
          case 'line':
            ctx.strokeStyle = p.color; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.size, p.y); ctx.stroke();
            break;
          case 'text':
            U.text(ctx, p.text, p.x, p.y, { size: p.size, color: p.color, weight: 900 });
            break;
        }
        ctx.restore();
      }
    }
  }

  G.Particles = Particles;
})(window.G);
