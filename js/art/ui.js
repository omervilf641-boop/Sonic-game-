/* ============================================================
   רכיבי ממשק — לוחות, כפתורים, HUD, תיבות דיאלוג
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const UI = G.UI = {};

  UI.roundBox = function (ctx, x, y, w, h, r, fill, stroke, lw) {
    ctx.save();
    U.roundRect(ctx, x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.lineWidth = lw || 2; ctx.strokeStyle = stroke; ctx.stroke(); }
    ctx.restore();
  };

  /* לוח מרכזי עם מסגרת כפולה */
  UI.panel = function (ctx, x, y, w, h, color) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
    U.roundRect(ctx, x, y, w, h, 20);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, U.shade(color || '#16215a', 0.16));
    g.addColorStop(1, U.shade(color || '#16215a', -0.28));
    ctx.fillStyle = g; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.20)';
    U.roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 17); ctx.stroke();
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,12,35,.7)';
    U.roundRect(ctx, x, y, w, h, 20); ctx.stroke();
    ctx.restore();
  };

  /* כפתור */
  UI.button = function (ctx, x, y, w, h, label, on, opt) {
    opt = opt || {};
    ctx.save();
    const lift = on ? 3 : 0;
    /* צל תחתון */
    U.roundRect(ctx, x, y - lift + 6, w, h, 14);
    ctx.fillStyle = on ? '#7a4d00' : 'rgba(8,10,28,.6)'; ctx.fill();
    U.roundRect(ctx, x, y - lift, w, h, 14);
    const g = ctx.createLinearGradient(0, y - lift, 0, y - lift + h);
    if (on) { g.addColorStop(0, '#ffe270'); g.addColorStop(1, '#f5a623'); }
    else { g.addColorStop(0, '#3a4890'); g.addColorStop(1, '#222c62'); }
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = on ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.22)';
    U.roundRect(ctx, x + 2, y - lift + 2, w - 4, h - 4, 12); ctx.stroke();
    U.text(ctx, label, x + w / 2, y - lift + h / 2 + 1, {
      size: opt.size || 23, color: on ? '#3a2400' : '#dfe6ff',
      outline: on ? 0 : 3, shadow: !on
    });
    ctx.restore();
  };

  /* גלולה קטנה עם טקסט */
  UI.pill = function (ctx, cx, cy, text, bg, color, size) {
    size = size || 18;
    const w = U.measure(ctx, text, size, 700) + 34;
    ctx.save();
    U.roundRect(ctx, cx - w / 2, cy - 17, w, 34, 17);
    ctx.fillStyle = bg || 'rgba(10,14,40,.72)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.24)'; ctx.stroke();
    U.text(ctx, text, cx, cy + 1, { size, color: color || '#fff', weight: 700 });
    ctx.restore();
  };

  /* אייקון טבעת קטן ל-HUD */
  UI.ringIcon = function (ctx, x, y, t, s) {
    s = s || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const p = Math.abs(Math.cos(t * 3));
    ctx.lineWidth = 4.4;
    const g = ctx.createLinearGradient(0, -11, 0, 11);
    g.addColorStop(0, '#fff2a8'); g.addColorStop(0.5, '#ffcf33'); g.addColorStop(1, '#e5a10f');
    ctx.strokeStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(1.6, p * 10.5), 10.5, 0, 0, 6.2832); ctx.stroke();
    ctx.restore();
  };

  /* HUD משחקי */
  UI.hud = function (ctx, o) {
    const t = o.t || 0;
    ctx.save();
    /* טבעות */
    if (o.rings != null) {
      UI.ringIcon(ctx, G.W - 40, 36, t);
      U.text(ctx, String(o.rings), G.W - 62, 37, {
        size: 30, align: 'right', color: o.ringFlash > 0 ? '#ff6a6a' : '#ffd447'
      });
      if (o.shield) {
        ctx.save();
        ctx.beginPath(); ctx.arc(G.W - 40, 68, 10, 0, 6.2832);
        ctx.fillStyle = 'rgba(140,235,255,.35)'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#8ef0ff'; ctx.stroke();
        U.text(ctx, 'מגן', G.W - 62, 68, { size: 14, align: 'right', color: '#8ef0ff' });
        ctx.restore();
      } else if (o.shieldP != null && o.shieldP > 0) {
        UI.bar(ctx, G.W - 118, 60, 78, 9, o.shieldP, '#63e8ff', '#8ef0ff');
      }
    }
    /* טקסט משמאל */
    if (o.left) {
      U.text(ctx, o.left, 24, 36, { size: 24, align: 'left', color: '#ffffff' });
    }
    if (o.left2) {
      U.text(ctx, o.left2, 24, 66, { size: 18, align: 'left', color: '#bcd0ff' });
    }
    /* מרכז */
    if (o.center) {
      U.text(ctx, o.center, G.W / 2, 34, { size: 26, color: '#ffffff' });
    }
    ctx.restore();
  };

  /* פס התקדמות */
  UI.bar = function (ctx, x, y, w, h, p, colA, colB) {
    ctx.save();
    U.roundRect(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = 'rgba(8,12,34,.65)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.stroke();
    const iw = Math.max(0, Math.min(1, p)) * (w - 6);
    if (iw > 2) {
      U.roundRect(ctx, x + 3, y + 3, iw, h - 6, (h - 6) / 2);
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, colA || '#ffd447'); g.addColorStop(1, colB || '#ff8a2e');
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  };

  /* תיבת דיבור לקאט־סצנות */
  UI.dialog = function (ctx, o) {
    const n = Math.max(1, (o.lines || []).length);
    const x = 60, w = G.W - 120, h = 46 + n * 34, y = G.H - h - 26;
    ctx.save();
    UI.panel(ctx, x, y, w, h, o.color || '#101a48');

    /* דובר */
    if (o.speaker) {
      const sw = U.measure(ctx, o.speaker, 19, 900) + 40;
      U.roundRect(ctx, x + 22, y - 17, sw, 34, 17);
      ctx.fillStyle = o.tagColor || '#ffd447'; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(10,12,35,.65)'; ctx.stroke();
      U.text(ctx, o.speaker, x + 22 + sw / 2, y + 1, { size: 19, color: '#2b1d00', shadow: false });
    }

    /* טקסט */
    const lines = o.lines || [];
    lines.forEach((ln, i) => {
      U.text(ctx, ln, G.W / 2, y + 34 + i * 34, { size: 22, color: '#eaf0ff', align: 'center' });
    });

    /* חיווי המשך */
    if (o.more) {
      const bob = Math.sin((o.t || 0) * 6) * 3;
      ctx.beginPath();
      ctx.moveTo(x + w - 42, y + h - 24 + bob);
      ctx.lineTo(x + w - 30, y + h - 24 + bob);
      ctx.lineTo(x + w - 36, y + h - 15 + bob);
      ctx.closePath();
      ctx.fillStyle = '#ffd447'; ctx.fill();
    }
    ctx.restore();
  };

  /* כותרת גדולה שמופיעה באמצע המסך */
  UI.banner = function (ctx, text, sub, k) {
    /* k: 0..1 התקדמות אנימציה */
    const e = U.easeOutBack(Math.min(1, k * 1.6));
    ctx.save();
    ctx.translate(G.W / 2, G.H / 2 - 30);
    ctx.scale(e, e);
    ctx.globalAlpha = Math.min(1, k * 3);
    U.text(ctx, text, 0, 0, { size: 58, color: '#ffd447', outline: 9, outlineColor: '#5a2f00' });
    if (sub) U.text(ctx, sub, 0, 52, { size: 24, color: '#ffffff', outline: 5 });
    ctx.restore();
  };

  /* קונפטי חגיגי — דטרמיניסטי, בקואורדינטות מסך */
  UI.confetti = function (ctx, t, alpha) {
    const COL = ['#ffd447', '#63e8ff', '#ff7ab8', '#8effc0', '#ffffff', '#ff9a3d'];
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    for (let i = 0; i < 70; i++) {
      const seed = i * 2654435761 % 1000 / 1000;
      const seed2 = (i * 40503) % 997 / 997;
      const sp = 90 + seed2 * 160;
      const x = U.wrap(seed * G.W + Math.sin(t * 1.2 + i) * 26, G.W);
      const y = U.wrap(seed2 * G.H + t * sp, G.H + 60) - 30;
      const sz = 5 + seed2 * 7;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t * (2 + seed * 4) + i);
      ctx.fillStyle = COL[i % COL.length];
      ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2);
      ctx.restore();
    }
    ctx.restore();
  };

  /* כרטיס תוצאה */
  UI.resultCard = function (ctx, o) {
    const w = 520, h = 300, x = (G.W - w) / 2, y = (G.H - h) / 2 - 10;
    if (o.k != null && o.k < 1) {
      const e = U.easeOutBack(U.clamp(o.k, 0, 1));
      ctx.save();
      ctx.translate(G.W / 2, G.H / 2 - 10);
      ctx.scale(0.72 + e * 0.28, 0.72 + e * 0.28);
      ctx.translate(-G.W / 2, -(G.H / 2 - 10));
      UI._card(ctx, o, x, y, w, h);
      ctx.restore();
      return;
    }
    UI._card(ctx, o, x, y, w, h);
  };

  UI._card = function (ctx, o, x, y, w, h) {
    UI.panel(ctx, x, y, w, h, o.color || '#16215a');
    U.text(ctx, o.title, G.W / 2, y + 48, { size: 38, color: '#ffd447' });
    (o.rows || []).forEach((r, i) => {
      U.text(ctx, r[0], x + 56, y + 108 + i * 42, { size: 21, align: 'right', color: '#bcd0ff' });
      U.text(ctx, r[1], x + w - 56, y + 108 + i * 42, { size: 24, align: 'left', color: '#ffffff' });
    });
    if (o.hint2) U.text(ctx, o.hint2, G.W / 2, y + h - 56, { size: 16, color: '#8effc0' });
    if (o.hint) U.text(ctx, o.hint, G.W / 2, y + h - 28, { size: 18, color: '#9fb0e0' });
  };
})(window.G);
