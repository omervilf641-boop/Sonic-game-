/* ============================================================
   ציור אביזרים — טבעות, קפיצים, קפסולות, שערים, שערי מעבר...
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const A = G.Art;
  const fo = A.fo;

  /* ---------- טבעת זהב ---------- */
  A.ring = function (ctx, x, y, t, scale) {
    const s = scale || 1;
    /* הטבעת מסתובבת סביב הציר האנכי */
    const p = Math.cos(t * 4.2);
    const rx = Math.max(1.6, Math.abs(p) * 11) * s;
    const ry = 11 * s;
    ctx.save();
    ctx.translate(x, y);
    /* זוהר */
    const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 22 * s);
    gl.addColorStop(0, 'rgba(255,225,120,.32)');
    gl.addColorStop(1, 'rgba(255,225,120,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(0, 0, 22 * s, 0, 6.2832); ctx.fill();

    ctx.lineWidth = 4.4 * s;
    const g = ctx.createLinearGradient(0, -ry, 0, ry);
    g.addColorStop(0, '#fff2a8'); g.addColorStop(0.45, '#ffcf33');
    g.addColorStop(0.75, '#e5a10f'); g.addColorStop(1, '#ffe27a');
    ctx.strokeStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 1.2 * s; ctx.strokeStyle = 'rgba(150,95,0,.5)';
    ctx.beginPath(); ctx.ellipse(0, 0, rx + 2.2 * s, ry + 2.2 * s, 0, 0, 6.2832); ctx.stroke();
    if (rx > 4 * s) {
      ctx.lineWidth = 1.4 * s; ctx.strokeStyle = 'rgba(255,255,255,.8)';
      ctx.beginPath(); ctx.ellipse(-rx * 0.35, -ry * 0.4, rx * 0.3, ry * 0.28, -0.5, 0, 6.2832); ctx.stroke();
    }
    ctx.restore();
  };

  /* ---------- קפיץ ---------- */
  A.spring = function (ctx, x, y, t, compress, dir) {
    ctx.save();
    ctx.translate(x, y);
    if (dir === 'left') ctx.rotate(Math.PI / 2);
    else if (dir === 'right') ctx.rotate(-Math.PI / 2);
    const c = compress || 0;
    const h = 19 - c * 12;
    /* בסיס */
    ctx.beginPath(); U.roundRect(ctx, -22, -7, 44, 9, 3.5);
    fo(ctx, '#c9cede', 1.8, 'rgba(30,28,60,.7)');
    /* קפיץ */
    ctx.strokeStyle = '#d8dce8'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = -6 - (i + 1) * (h / 3.4);
      ctx.beginPath();
      ctx.moveTo(-16, yy + 3); ctx.lineTo(16, yy);
      ctx.stroke();
    }
    /* פטרייה אדומה */
    ctx.beginPath();
    U.roundRect(ctx, -24, -h - 19, 48, 19, 8);
    const g = ctx.createLinearGradient(0, -h - 19, 0, -h);
    g.addColorStop(0, '#ff6b5e'); g.addColorStop(1, '#c62b1e');
    fo(ctx, g, 2.2);
    /* חץ מעלה */
    ctx.beginPath();
    ctx.moveTo(0, -h - 16); ctx.lineTo(8.5, -h - 7.5); ctx.lineTo(-8.5, -h - 7.5);
    ctx.closePath(); fo(ctx, '#fff5c4', 0);
    ctx.restore();
  };

  /* ---------- לוח האצה ---------- */
  A.boostPad = function (ctx, x, y, t, w) {
    w = w || 60;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -w / 2, -9, w, 11, 4);
    fo(ctx, '#1b2450', 1.8, 'rgba(20,18,40,.8)');
    const n = Math.max(2, Math.floor(w / 22));
    for (let i = 0; i < n; i++) {
      const ph = U.wrap(t * 2.2 + i / n, 1);
      const px = -w / 2 + 8 + ph * (w - 16);
      ctx.globalAlpha = Math.sin(ph * Math.PI);
      ctx.beginPath();
      ctx.moveTo(px - 6, -7); ctx.lineTo(px + 4, -3.5); ctx.lineTo(px - 6, 0);
      ctx.closePath(); fo(ctx, '#63e8ff', 0);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  };

  /* ---------- קופסת פריט ---------- */
  A.itemBox = function (ctx, x, y, t, kind) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.4) * 1.5);
    ctx.beginPath(); U.roundRect(ctx, -19, -38, 38, 38, 5);
    const g = ctx.createLinearGradient(0, -38, 0, 0);
    g.addColorStop(0, '#f3f6ff'); g.addColorStop(1, '#b9c3dd');
    fo(ctx, g, 2.2);
    ctx.beginPath(); U.roundRect(ctx, -15, -34, 30, 25, 3);
    fo(ctx, '#25306b', 1.4, 'rgba(20,18,40,.6)');
    ctx.save();
    ctx.beginPath(); U.roundRect(ctx, -15, -34, 30, 25, 3); ctx.clip();
    if (kind === 'ring') {
      A.ring(ctx, 0, -21, t * 1.2, 0.7);
    } else if (kind === 'shield') {
      ctx.beginPath(); ctx.arc(0, -21, 9, 0, 6.2832);
      fo(ctx, 'rgba(120,210,255,.85)', 1.6, '#2a86c8');
    } else if (kind === 'speed') {
      ctx.beginPath();
      ctx.moveTo(-7, -29); ctx.lineTo(4, -24); ctx.lineTo(-2, -23);
      ctx.lineTo(7, -14); ctx.lineTo(-5, -19); ctx.lineTo(2, -20);
      ctx.closePath(); fo(ctx, '#ffe14d', 1.2, '#a06a00');
    }
    /* ברק */
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#fff';
    const sh = U.wrap(t * 0.5, 1) * 50 - 25;
    ctx.beginPath(); ctx.moveTo(sh, -36); ctx.lineTo(sh + 8, -36); ctx.lineTo(sh - 4, -8); ctx.lineTo(sh - 12, -8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); U.roundRect(ctx, -19, -7, 38, 7, 2);
    fo(ctx, '#8d97b5', 1.4, 'rgba(20,18,40,.6)');
    ctx.restore();
  };

  /* ---------- עמוד ביקורת ---------- */
  A.checkpoint = function (ctx, x, y, t, active) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -4, -56, 8, 56, 3);
    fo(ctx, '#c9cede', 1.8, 'rgba(30,28,60,.7)');
    ctx.beginPath(); ctx.ellipse(0, -1, 13, 4.5, 0, 0, 6.2832);
    fo(ctx, '#8d97b5', 1.4, 'rgba(30,28,60,.6)');
    /* כדור */
    const spin = active ? t * 9 : 0;
    ctx.save();
    ctx.translate(0, -62); ctx.rotate(spin);
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.2832);
    const g = ctx.createRadialGradient(-4, -4, 1, 0, 0, 12);
    g.addColorStop(0, active ? '#8effc0' : '#ff9a9a');
    g.addColorStop(1, active ? '#12a84f' : '#b02020');
    fo(ctx, g, 2);
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath(); ctx.arc(-4, -4, 3, 0, 6.2832); ctx.fill();
    ctx.restore();
    if (active) {
      ctx.globalAlpha = 0.28 + Math.sin(t * 5) * 0.12;
      ctx.beginPath(); ctx.arc(0, -62, 18 + Math.sin(t * 5) * 3, 0, 6.2832);
      ctx.strokeStyle = '#8effc0'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  /* ---------- שער סיום ---------- */
  A.goalPost = function (ctx, x, y, t, done) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -5, -104, 10, 104, 4);
    fo(ctx, '#d5daea', 2, 'rgba(30,28,60,.7)');
    ctx.beginPath(); ctx.ellipse(0, -1, 17, 5.5, 0, 0, 6.2832);
    fo(ctx, '#9aa3c0', 1.5, 'rgba(30,28,60,.6)');
    /* לוח מסתובב */
    const sp = done ? t * 10 : 0;
    const w = Math.abs(Math.cos(sp)) * 30 + 4;
    ctx.save();
    ctx.translate(0, -114);
    ctx.beginPath(); U.roundRect(ctx, -w / 2, -22, w, 44, 6);
    fo(ctx, Math.cos(sp) > 0 || !done ? '#f2f5ff' : '#3a4a9e', 2.2, 'rgba(30,28,60,.75)');
    if (w > 18) {
      ctx.save();
      ctx.scale(Math.min(1, w / 34), 1);
      if (Math.cos(sp) > 0 || !done) {
        /* פרצוף סוניק */
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.2832); fo(ctx, '#2f7fe0', 1.6);
        ctx.beginPath(); ctx.ellipse(3, 3, 8, 6, 0, 0, 6.2832); fo(ctx, '#f6c98f', 1.2);
        ctx.beginPath(); ctx.arc(7, 1.5, 2, 0, 6.2832); fo(ctx, '#1d1a2e', 0);
        ctx.beginPath(); ctx.ellipse(-1, -4, 4, 5, 0, 0, 6.2832); fo(ctx, '#fff', 1);
        ctx.beginPath(); ctx.ellipse(0, -3.5, 2, 3, 0, 0, 6.2832); fo(ctx, '#2ecc71', 0);
      } else {
        /* פרצוף אגמן */
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.2832); fo(ctx, '#f3c793', 1.6);
        ctx.beginPath(); U.roundRect(ctx, -12, -9, 24, 6, 3); fo(ctx, '#33333f', 1.2);
        ctx.beginPath();
        ctx.moveTo(0, 3); ctx.quadraticCurveTo(-9, 0, -12, 6);
        ctx.quadraticCurveTo(-6, 10, 0, 6);
        ctx.quadraticCurveTo(6, 10, 12, 6);
        ctx.quadraticCurveTo(9, 0, 0, 3);
        ctx.closePath(); fo(ctx, '#c8571f', 1.2);
      }
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  };

  /* ---------- קפסולת חברים ---------- */
  A.capsule = function (ctx, x, y, t, o) {
    o = o || {};
    ctx.save();
    ctx.translate(x, y);
    const open = o.open || 0;
    /* בסיס */
    ctx.beginPath(); U.roundRect(ctx, -34, -12, 68, 14, 4);
    fo(ctx, '#7a8199', 2, 'rgba(30,28,60,.75)');
    ctx.beginPath(); U.roundRect(ctx, -28, -8, 56, 5, 2);
    fo(ctx, '#4b5165', 0);
    /* גוף */
    ctx.beginPath(); U.roundRect(ctx, -30, -66, 60, 56, 10);
    const g = ctx.createLinearGradient(-30, -66, 30, -10);
    g.addColorStop(0, '#cfd6e8'); g.addColorStop(1, '#8f98b4');
    fo(ctx, g, 2.3);
    /* זכוכית */
    ctx.save();
    ctx.beginPath(); U.roundRect(ctx, -23, -60, 46, 44, 8); ctx.clip();
    ctx.fillStyle = open > 0.9 ? 'rgba(180,240,255,.25)' : 'rgba(140,215,255,.45)';
    ctx.fillRect(-24, -61, 48, 46);
    if (o.who) A.trapped(ctx, o.who, 0, -18, t);
    ctx.globalAlpha = 0.28; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(-20, -60); ctx.lineTo(-6, -60); ctx.lineTo(-20, -16); ctx.lineTo(-30, -16);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); U.roundRect(ctx, -23, -60, 46, 44, 8);
    ctx.lineWidth = 2.4; ctx.strokeStyle = 'rgba(30,28,60,.75)'; ctx.stroke();

    /* ברגים */
    ctx.fillStyle = '#6a7189';
    [[-26, -62], [26, -62], [-26, -14], [26, -14]].forEach(p => {
      ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 6.2832); ctx.fill();
    });

    /* כפתור */
    const press = o.pressed ? 3 : 0;
    ctx.beginPath(); U.roundRect(ctx, -13, -80 + press, 26, 12, 5);
    fo(ctx, o.pressed ? '#7ce89a' : '#ff5a4a', 2, 'rgba(30,28,60,.75)');
    ctx.beginPath(); U.roundRect(ctx, -9, -77 + press, 18, 4, 2);
    fo(ctx, 'rgba(255,255,255,.55)', 0);
    if (!o.pressed) {
      ctx.globalAlpha = 0.35 + Math.sin(t * 6) * 0.2;
      ctx.beginPath(); U.roundRect(ctx, -16, -83, 32, 18, 7);
      ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  /* ---------- שער מעבר בין עולמות ---------- */
  A.portal = function (ctx, x, y, t, o) {
    o = o || {};
    const s = o.scale == null ? 1 : o.scale;
    const c1 = o.color1 || '#9b6bff';
    const c2 = o.color2 || '#31d7ff';
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    /* הילה */
    const gl = ctx.createRadialGradient(0, 0, 6, 0, 0, 78);
    gl.addColorStop(0, U.rgba('#ffffff', 0.28));
    gl.addColorStop(0.45, U.rgba(c1.replace('#', '#'), 0.22));
    gl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(0, 0, 78, 0, 6.2832); ctx.fill();
    /* מערבולת */
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 54, 0, 0, 6.2832); ctx.clip();
    const bg = ctx.createLinearGradient(0, -54, 0, 54);
    bg.addColorStop(0, c1); bg.addColorStop(1, '#150a33');
    ctx.fillStyle = bg; ctx.fillRect(-42, -56, 84, 112);
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.55 - i * 0.07;
      ctx.strokeStyle = i % 2 ? c2 : '#ffffff';
      ctx.beginPath();
      for (let a = 0; a < 7.6; a += 0.22) {
        const r = a * 5.4;
        const th = a + t * (1.6 + i * 0.28) + i * 1.25;
        const px = Math.cos(th) * r * 0.74, py = Math.sin(th) * r;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    /* מסגרת */
    ctx.beginPath(); ctx.ellipse(0, 0, 40, 54, 0, 0, 6.2832);
    ctx.lineWidth = 6; ctx.strokeStyle = c2; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke();
    ctx.restore();
  };

  /* ---------- קוצים ---------- */
  A.spikes = function (ctx, x, y, w, up) {
    ctx.save();
    ctx.translate(x, y);
    if (!up) ctx.scale(1, -1);
    const n = Math.max(2, Math.round(w / 19));
    const step = w / n;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const px = -w / 2 + i * step;
      ctx.moveTo(px, 0); ctx.lineTo(px + step / 2, -21); ctx.lineTo(px + step, 0);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(0, -21, 0, 0);
    g.addColorStop(0, '#f0f3ff'); g.addColorStop(1, '#6a7089');
    fo(ctx, g, 1.8, 'rgba(30,28,60,.75)');
    ctx.beginPath(); U.roundRect(ctx, -w / 2, -3, w, 7, 2);
    fo(ctx, '#5b6178', 1.6, 'rgba(30,28,60,.75)');
    ctx.restore();
  };

  /* ---------- ארגז עץ ---------- */
  A.crate = function (ctx, x, y, s) {
    s = s || 34;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -s / 2, -s, s, s, 3);
    fo(ctx, '#b6803f', 2, 'rgba(50,30,10,.8)');
    ctx.strokeStyle = 'rgba(80,50,15,.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-s / 2, -s); ctx.lineTo(s / 2, 0);
    ctx.moveTo(s / 2, -s); ctx.lineTo(-s / 2, 0);
    ctx.stroke();
    ctx.beginPath(); U.roundRect(ctx, -s / 2 + 2, -s + 2, s - 4, 5, 2);
    fo(ctx, 'rgba(255,230,180,.35)', 0);
    ctx.restore();
  };

  /* ---------- גביש / יהלום מוסתר ---------- */
  A.gem = function (ctx, x, y, t, color) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.2) * 3);
    ctx.rotate(Math.sin(t * 1.4) * 0.14);
    const c = color || '#63e8ff';
    const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    gl.addColorStop(0, U.rgba('#ffffff', 0.35)); gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, 24, 0, 6.2832); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(10, -4); ctx.lineTo(0, 14); ctx.lineTo(-10, -4);
    ctx.closePath();
    fo(ctx, c, 1.8, 'rgba(20,30,60,.7)');
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(0, 14); ctx.moveTo(-10, -4); ctx.lineTo(10, -4);
    ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.stroke();
    ctx.restore();
  };

  /* ---------- רסיס פריזמה ---------- */
  A.shard = function (ctx, x, y, t, scale) {
    const sc = scale || 1;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2) * 4);
    ctx.scale(sc, sc);
    ctx.rotate(Math.sin(t * 1.1) * 0.18);
    const gl = ctx.createRadialGradient(0, 0, 3, 0, 0, 34);
    gl.addColorStop(0, 'rgba(255,255,255,.45)');
    gl.addColorStop(0.5, 'rgba(150,120,255,.30)');
    gl.addColorStop(1, 'rgba(150,120,255,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, 6.2832); ctx.fill();
    /* גוף הגביש */
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(11, -6); ctx.lineTo(6, 18);
    ctx.lineTo(-6, 18); ctx.lineTo(-11, -6);
    ctx.closePath();
    const g = ctx.createLinearGradient(-11, -20, 11, 18);
    g.addColorStop(0, '#e6d4ff'); g.addColorStop(0.45, '#9b6bff'); g.addColorStop(1, '#5a2ec8');
    fo(ctx, g, 2, 'rgba(30,10,70,.75)');
    /* פאות */
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(0, 18);
    ctx.moveTo(-11, -6); ctx.lineTo(11, -6);
    ctx.lineWidth = 1.4; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -20); ctx.lineTo(-11, -6); ctx.lineTo(0, -6); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
    /* ניצוץ */
    const k = U.wrap(t * 0.8, 1);
    ctx.save();
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.9;
    U.star(ctx, 6, -14, 4, 8, 2.4, t * 2);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  /* ---------- פריזמת הפרדוקס ---------- */
  A.prism = function (ctx, x, y, t, o) {
    o = o || {};
    const sc = o.scale == null ? 1 : o.scale;
    const broken = o.broken || 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    /* הילה */
    const gl = ctx.createRadialGradient(0, 0, 10, 0, 0, 130);
    gl.addColorStop(0, U.rgba('#ffffff', 0.5 - broken * 0.3));
    gl.addColorStop(0.4, U.rgba('#9b6bff', 0.34));
    gl.addColorStop(1, 'rgba(120,90,255,0)');
    ctx.fillStyle = gl;
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, 6.2832); ctx.fill();
    /* טבעות מסתובבות */
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(t * (0.5 + i * 0.3) + i * 1.1);
      ctx.strokeStyle = i % 2 ? '#7fe8ff' : '#c9a8ff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 74 - i * 9, 26 + i * 8, 0, 0, 6.2832); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    /* הגביש הגדול */
    const spread = broken * 26;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 1.2566;
      ctx.save();
      ctx.translate(Math.cos(a) * spread, Math.sin(a) * spread);
      ctx.rotate(broken * (i - 2) * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, -54); ctx.lineTo(28, -16); ctx.lineTo(17, 48);
      ctx.lineTo(-17, 48); ctx.lineTo(-28, -16);
      ctx.closePath();
      const g = ctx.createLinearGradient(-28, -54, 28, 48);
      g.addColorStop(0, '#f0e6ff'); g.addColorStop(0.4, '#a97bff'); g.addColorStop(1, '#5a2ec8');
      ctx.globalAlpha = i === 0 ? 1 : broken;
      fo(ctx, g, 2.6, 'rgba(30,10,70,.8)');
      ctx.restore();
      if (broken <= 0) break;
    }
    ctx.restore();
  };

  /* ---------- מדליה ---------- */
  A.medal = function (ctx, x, y, kind, s) {
    s = s || 1;
    const col = kind === 'gold' ? ['#ffe066', '#e0a500']
              : kind === 'silver' ? ['#eef1f7', '#a7aec2']
              : ['#e8a068', '#a4652c'];
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(-2, -2); ctx.lineTo(-14, -4); ctx.closePath();
    fo(ctx, '#4b7bd8', 1.2);
    ctx.beginPath(); ctx.moveTo(8, -18); ctx.lineTo(2, -2); ctx.lineTo(14, -4); ctx.closePath();
    fo(ctx, '#e04b5b', 1.2);
    const g = ctx.createLinearGradient(0, -12, 0, 14);
    g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    ctx.beginPath(); ctx.arc(0, 4, 13, 0, 6.2832);
    fo(ctx, g, 2, 'rgba(60,40,0,.65)');
    ctx.beginPath(); ctx.arc(0, 4, 8.5, 0, 6.2832);
    ctx.lineWidth = 1.4; ctx.strokeStyle = U.rgba('#ffffff', 0.55); ctx.stroke();
    U.star(ctx, 0, 4, 5, 6.5, 2.8, 0);
    fo(ctx, U.rgba('#ffffff', 0.8), 0);
    ctx.restore();
  };

  /* ---------- שלט הכוונה ---------- */
  A.sign = function (ctx, x, y, text, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -3, -34, 6, 34, 2);
    fo(ctx, '#8a5a2b', 1.6, 'rgba(40,25,10,.7)');
    const w = Math.max(64, U.measure(ctx, text, 15, 700) + 24);
    ctx.beginPath(); U.roundRect(ctx, -w / 2, -60, w, 28, 6);
    fo(ctx, color || '#f5e3bd', 2, 'rgba(60,40,15,.75)');
    U.text(ctx, text, 0, -46, { size: 15, color: '#4a3110', weight: 700, outline: 0, shadow: false });
    ctx.restore();
  };

  /* ---------- לולאה (רקע דקורטיבי לפרק 2) ---------- */
  A.loopRing = function (ctx, cx, cy, r, theme) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = 15;
    ctx.strokeStyle = theme.dirt2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 11;
    ctx.strokeStyle = theme.dirt;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.groundTop;
    ctx.beginPath(); ctx.arc(0, 0, r - 5.5, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([9, 11]);
    ctx.lineWidth = 2.5; ctx.strokeStyle = U.rgba('#ffffff', 0.35);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };

  /* ---------- פלטפורמה נעה ---------- */
  A.platform = function (ctx, x, y, w, h, theme) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath(); U.roundRect(ctx, -w / 2, 0, w, h, 5);
    fo(ctx, theme.dirt2, 2, 'rgba(20,18,40,.7)');
    ctx.beginPath(); U.roundRect(ctx, -w / 2, 0, w, h * 0.42, 5);
    fo(ctx, theme.groundTop, 0);
    ctx.beginPath(); U.roundRect(ctx, -w / 2 + 3, 2.5, w - 6, 3, 1.6);
    fo(ctx, U.rgba('#ffffff', 0.35), 0);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(-w / 2 + 8 + i * (w - 16) / 2, h - 4, 2, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
    }
    ctx.restore();
  };

  /* ---------- בלון הכוונה בפרק 4 ---------- */
  A.balloon = function (ctx, x, y, t, color) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.6) * 4);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, 14, 0, 26); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -13, 13, 16, 0, 0, 6.2832);
    fo(ctx, color || '#ff7ab8', 1.8, 'rgba(30,28,60,.6)');
    ctx.beginPath(); ctx.ellipse(-4, -19, 4, 5.5, -0.4, 0, 6.2832);
    fo(ctx, 'rgba(255,255,255,.6)', 0);
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 2); ctx.lineTo(0, -3); ctx.closePath();
    fo(ctx, color || '#ff7ab8', 1.2);
    ctx.restore();
  };

  /* ---------- חץ הכוונה ---------- */
  A.arrow = function (ctx, x, y, t, angle, color) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 3) * 4);
    ctx.rotate(angle || 0);
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-4, -12); ctx.lineTo(-4, -5);
    ctx.lineTo(-14, -5); ctx.lineTo(-14, 5); ctx.lineTo(-4, 5); ctx.lineTo(-4, 12);
    ctx.closePath();
    fo(ctx, color || '#ffd447', 2, 'rgba(60,40,0,.7)');
    ctx.restore();
  };
  /* ============================================================
     קליעים של מהלכי התקיפה
     ============================================================ */
  A.shot = function (ctx, kind, x, y, t, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir || 1, 1);

    if (kind === 'spear') {
      /* חנית כאוס של שאדו — חוד אנרגיה צהוב עם שובל */
      ctx.save();
      ctx.globalAlpha = 0.5;
      const g = ctx.createLinearGradient(-42, 0, 6, 0);
      g.addColorStop(0, 'rgba(255,210,80,0)');
      g.addColorStop(1, 'rgba(255,230,140,.9)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-44, -5); ctx.lineTo(4, 0); ctx.lineTo(-44, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(19, 0); ctx.lineTo(-2, -9); ctx.lineTo(-9, 0); ctx.lineTo(-2, 9);
      ctx.closePath();
      fo(ctx, '#ffe36a', 2, 'rgba(120,70,0,.75)');
      ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(0, -4); ctx.lineTo(-3, 0); ctx.lineTo(0, 4);
      ctx.closePath(); fo(ctx, '#fffbe0', 0);

    } else if (kind === 'bolt') {
      /* פגז אנרגיה של ניין */
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = 'rgba(255,150,60,.8)';
      ctx.beginPath(); ctx.ellipse(-16, 0, 20, 5, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, 6.2832);
      fo(ctx, '#ffb04a', 2, 'rgba(90,40,0,.8)');
      ctx.beginPath(); ctx.ellipse(2, -1.6, 5, 3.4, 0, 0, 6.2832);
      fo(ctx, '#fff0c8', 0);

    } else {
      /* צ׳יז — הצ׳או של קרים, מסתובב באוויר */
      const w = Math.sin(t * 22);
      ctx.rotate(Math.sin(t * 9) * 0.3);
      /* כנפיים */
      for (let i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.scale(1, i);
        ctx.beginPath();
        ctx.moveTo(-2, -6);
        ctx.quadraticCurveTo(-16, -20 - w * 5, -22, -8);
        ctx.quadraticCurveTo(-14, -4, -2, -6);
        ctx.closePath();
        fo(ctx, '#dff0ff', 1.6, 'rgba(40,60,110,.6)');
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.2832);
      fo(ctx, '#bfe8ff', 2, 'rgba(30,60,110,.75)');
      /* כדור מעל הראש */
      ctx.beginPath(); ctx.ellipse(0, -17, 6.5, 4, 0, 0, 6.2832);
      fo(ctx, '#ffd447', 1.6, 'rgba(120,80,0,.6)');
      ctx.beginPath(); ctx.arc(-3.6, -1.5, 1.9, 0, 6.2832); fo(ctx, '#22304a', 0);
      ctx.beginPath(); ctx.arc(3.6, -1.5, 1.9, 0, 6.2832); fo(ctx, '#22304a', 0);
    }
    ctx.restore();
  };

  /* קשת המכה — הבזק חצי־עיגול שנפתח לאורך התנועה */
  A.swing = function (ctx, x, y, k, reach, h, dir, color, both) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.sin(Math.min(1, k) * Math.PI) * 0.85;
    const sides = both ? [1, -1] : [dir >= 0 ? 1 : -1];
    for (const sgn of sides) {
      ctx.save();
      ctx.scale(sgn, 1);
      const a0 = -1.25 + k * 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, reach, a0, a0 + 1.5);
      ctx.arc(0, 0, reach * 0.42, a0 + 1.5, a0, true);
      ctx.closePath();
      const g = ctx.createRadialGradient(0, 0, reach * 0.4, 0, 0, reach);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.55, color);
      g.addColorStop(1, 'rgba(255,255,255,.92)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  };

})(window.G);
