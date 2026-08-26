/* ============================================================
   סוניק: הרפתקת העולמות — פונקציות עזר
   ============================================================ */
window.G = window.G || {};

(function (G) {
  'use strict';

  const U = G.U = {};

  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.approach = (v, target, step) => (v < target ? Math.min(v + step, target) : Math.max(v - step, target));
  U.sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
  U.rand = (a, b) => a + Math.random() * (b - a);
  U.randInt = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  U.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
  U.wrap = (v, m) => ((v % m) + m) % m;

  /* מחולל מספרים אקראיים עם זרע — כדי שהרקעים ייראו זהים בכל ריצה */
  U.seeded = function (seed) {
    let s = seed >>> 0 || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  /* האצות (easing) */
  U.easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  U.easeInCubic = (t) => t * t * t;
  U.easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  U.easeOutBack = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  U.easeOutElastic = (t) => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  };
  U.easeOutQuad = (t) => 1 - (1 - t) * (1 - t);

  /* התנגשויות */
  U.aabb = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  U.pointInRect = (px, py, r) =>
    px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

  U.circleRect = function (cx, cy, cr, r) {
    const nx = U.clamp(cx, r.x, r.x + r.w);
    const ny = U.clamp(cy, r.y, r.y + r.h);
    return (cx - nx) * (cx - nx) + (cy - ny) * (cy - ny) <= cr * cr;
  };

  /* צבעים */
  U.rgba = (hex, a) => {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  };
  U.shade = function (hex, amt) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  };

  /* פורמט זמן — mm:ss.cc */
  U.fmtTime = function (sec) {
    if (sec < 0) sec = 0;
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const c = Math.floor((sec * 100) % 100);
    return `${m}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
  };

  /* ציור: מלבן מעוגל */
  U.roundRect = function (ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  };

  /* ציור: אליפסה מסובבת */
  U.ellipse = function (ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
  };

  /* ציור: כוכב */
  U.star = function (ctx, x, y, spikes, outer, inner, rot) {
    let a = (rot || 0) - Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
    for (let i = 0; i < spikes; i++) {
      a += step; ctx.lineTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
      a += step; ctx.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
    }
    ctx.closePath();
  };

  /* מסלול חלק דרך נקודות (עקומת קטמול-רום מפושטת) */
  U.smoothPath = function (ctx, pts, closed) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? 0 : i - 1];
      const p1 = pts[i], p2 = pts[i + 1];
      const p3 = pts[i + 2] ? pts[i + 2] : p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2.x, p2.y);
    }
    if (closed) ctx.closePath();
  };

  /* טקסט עם מסגרת — קריא על כל רקע */
  U.text = function (ctx, str, x, y, opt) {
    opt = opt || {};
    const size = opt.size || 22;
    const weight = opt.weight || 900;
    ctx.save();
    ctx.font = `${weight} ${size}px ${G.FONT}`;
    ctx.textAlign = opt.align || 'center';
    ctx.textBaseline = opt.baseline || 'middle';
    ctx.direction = opt.dir || 'rtl';
    if (opt.shadow !== false) {
      ctx.lineJoin = 'round';
      ctx.lineWidth = opt.outline || Math.max(3, size * 0.16);
      ctx.strokeStyle = opt.outlineColor || 'rgba(0,0,0,.55)';
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = opt.color || '#fff';
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  U.measure = function (ctx, str, size, weight) {
    ctx.save();
    ctx.font = `${weight || 900} ${size || 22}px ${G.FONT}`;
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w;
  };

  /* טיימר פשוט לאירועים חוזרים */
  U.Timer = function (interval) {
    this.t = 0; this.interval = interval;
  };
  U.Timer.prototype.tick = function (dt) {
    this.t += dt;
    if (this.t >= this.interval) { this.t -= this.interval; return true; }
    return false;
  };

  G.FONT = "'Rubik','Heebo','Arial Hebrew',Arial,sans-serif";
})(window.G);
