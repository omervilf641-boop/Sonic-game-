/* ============================================================
   רקעים בפרלקסה — שכבה על שכבה, פרוצדורלי וזהה בכל ריצה
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  /* רעש דטרמיניסטי לפי אינדקס */
  function hash(i, s) {
    let x = (i * 374761393 + (s || 0) * 668265263) >>> 0;
    x = (x ^ (x >> 13)) * 1274126177 >>> 0;
    return ((x ^ (x >> 16)) >>> 0) / 4294967296;
  }

  const BG = G.BG = {};

  /* ---------- שמיים ---------- */
  function sky(ctx, th) {
    const g = ctx.createLinearGradient(0, 0, 0, G.H);
    g.addColorStop(0, th.sky[0]);
    g.addColorStop(0.55, th.sky[1]);
    g.addColorStop(1, th.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, G.W, G.H);
  }

  function stars(ctx, camX, t) {
    for (let i = 0; i < 130; i++) {
      const x = U.wrap(hash(i, 1) * 2400 - camX * 0.04, 1100) - 70;
      const y = hash(i, 2) * G.H * 0.8;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + hash(i, 3) * 2) + i));
      const r = 0.7 + hash(i, 4) * 1.7;
      ctx.globalAlpha = tw;
      ctx.fillStyle = i % 9 === 0 ? '#9ad8ff' : '#ffffff';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function sunGlow(ctx, th, x, y, r) {
    const g = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    g.addColorStop(0, U.rgba('#ffffff', 0.95));
    g.addColorStop(0.28, th.sun);
    g.addColorStop(0.5, U.rgba(th.sun, 0.28));
    g.addColorStop(1, U.rgba(th.sun, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
  }

  /* ---------- עננים ---------- */
  function clouds(ctx, th, camX, t, par, baseY, scale, alpha, seed) {
    const sp = 330 * scale;
    const ox = camX * par + t * 6 * scale;
    const i0 = Math.floor((ox - 260) / sp), i1 = Math.ceil((ox + G.W + 260) / sp);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = th.cloud;
    for (let i = i0; i <= i1; i++) {
      const x = i * sp + hash(i, seed) * sp * 0.6 - ox;
      const y = baseY + hash(i, seed + 1) * 70 * scale;
      const s = (0.7 + hash(i, seed + 2) * 0.7) * scale;
      ctx.beginPath();
      ctx.ellipse(x, y, 46 * s, 20 * s, 0, 0, 6.2832);
      ctx.ellipse(x - 32 * s, y + 5 * s, 28 * s, 14 * s, 0, 0, 6.2832);
      ctx.ellipse(x + 30 * s, y + 6 * s, 26 * s, 13 * s, 0, 0, 6.2832);
      ctx.ellipse(x - 8 * s, y - 13 * s, 26 * s, 16 * s, 0, 0, 6.2832);
      ctx.ellipse(x + 15 * s, y - 9 * s, 20 * s, 13 * s, 0, 0, 6.2832);
      ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- שכבת גבעות ---------- */
  function hills(ctx, camX, par, baseY, spacing, rMin, rMax, color, seed, checker, checkColor) {
    const ox = camX * par;
    const i0 = Math.floor((ox - rMax) / spacing) - 1;
    const i1 = Math.ceil((ox + G.W + rMax) / spacing) + 1;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-60, G.H + 10);
    ctx.lineTo(-60, baseY);
    for (let i = i0; i <= i1; i++) {
      const r = rMin + hash(i, seed) * (rMax - rMin);
      const x = i * spacing + (hash(i, seed + 7) - 0.5) * spacing * 0.5 - ox;
      const flat = 0.55 + hash(i, seed + 3) * 0.5;
      ctx.lineTo(x - r, baseY);
      ctx.quadraticCurveTo(x - r * 0.55, baseY - r * flat * 1.5, x, baseY - r * flat);
      ctx.quadraticCurveTo(x + r * 0.55, baseY - r * flat * 1.5, x + r, baseY);
    }
    ctx.lineTo(G.W + 60, baseY);
    ctx.lineTo(G.W + 60, G.H + 10);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-60, baseY - rMax * 1.7, G.W + 120, 10);
    ctx.restore();
    if (checker) {
      ctx.clip();
      ctx.fillStyle = checkColor;
      const cs = 26;
      const sx = -U.wrap(ox, cs * 2);
      for (let gx = sx; gx < G.W + cs * 2; gx += cs) {
        for (let gy = baseY - rMax * 1.6; gy < G.H + cs; gy += cs) {
          if ((Math.round((gx - sx) / cs) + Math.round(gy / cs)) % 2 === 0) ctx.fillRect(gx, gy, cs, cs);
        }
      }
    }
    ctx.restore();
  }

  /* ---------- עצים ---------- */
  function trees(ctx, th, camX, par, baseY, spacing, scale, seed, kind) {
    const ox = camX * par;
    const i0 = Math.floor((ox - 200) / spacing) - 1;
    const i1 = Math.ceil((ox + G.W + 200) / spacing) + 1;
    for (let i = i0; i <= i1; i++) {
      const x = i * spacing + (hash(i, seed) - 0.5) * spacing * 0.7 - ox;
      const s = scale * (0.75 + hash(i, seed + 1) * 0.5);
      const y = baseY + hash(i, seed + 2) * 12 * scale;
      ctx.save();
      ctx.translate(x, y); ctx.scale(s, s);
      if (kind === 'palm') {
        ctx.beginPath();
        ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-2, -42, 5, -76);
        ctx.lineTo(14, -74); ctx.quadraticCurveTo(7, -40, 5, 0);
        ctx.closePath();
        ctx.fillStyle = th.trunk; ctx.fill();
        ctx.fillStyle = U.shade(th.trunk, -0.22);
        for (let k = 0; k < 7; k++) {
          ctx.fillRect(-4 + k * 0.9, -12 - k * 9, 11 - k * 0.4, 3.2);
        }
        const top = -78;
        for (let k = 0; k < 7; k++) {
          const a = -2.85 + k * 0.55;
          const L = 44 + (k % 2) * 10;
          const ex = 8 + Math.cos(a) * L;
          const ey = top + Math.sin(a) * L * 0.75 + 18;
          const mx = 8 + Math.cos(a) * L * 0.52;
          const my = top + Math.sin(a) * L * 0.40;
          const nx = -Math.sin(a), ny = Math.cos(a);
          const wd = 14;
          ctx.beginPath();
          ctx.moveTo(8, top);
          ctx.quadraticCurveTo(mx + nx * wd, my + ny * wd, ex, ey);
          ctx.quadraticCurveTo(mx - nx * wd, my - ny * wd, 8, top);
          ctx.closePath();
          ctx.fillStyle = k % 2 ? th.tree : U.shade(th.tree, 0.14);
          ctx.fill();
          ctx.strokeStyle = U.rgba('#000000', 0.14); ctx.lineWidth = 1.4; ctx.stroke();
        }
        ctx.fillStyle = '#c98a3c';
        ctx.beginPath(); ctx.arc(3, top + 8, 4.5, 0, 6.2832);
        ctx.arc(13, top + 10, 4.5, 0, 6.2832); ctx.fill();
      } else if (kind === 'pine') {
        ctx.fillStyle = th.trunk;
        ctx.fillRect(-4, -22, 8, 22);
        for (let k = 0; k < 3; k++) {
          const yy = -20 - k * 22;
          const w = 30 - k * 6;
          ctx.beginPath();
          ctx.moveTo(-w, yy); ctx.lineTo(0, yy - 34); ctx.lineTo(w, yy);
          ctx.closePath();
          ctx.fillStyle = k % 2 ? th.tree : U.shade(th.tree, 0.1);
          ctx.fill();
        }
      } else if (kind === 'blob') {
        ctx.fillStyle = th.trunk;
        ctx.fillRect(-5, -34, 10, 34);
        ctx.fillStyle = th.tree;
        ctx.beginPath();
        ctx.arc(0, -46, 24, 0, 6.2832);
        ctx.arc(-18, -38, 16, 0, 6.2832);
        ctx.arc(18, -38, 16, 0, 6.2832);
        ctx.arc(-6, -60, 16, 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = U.rgba('#ffffff', 0.13);
        ctx.beginPath(); ctx.arc(-8, -54, 12, 0, 6.2832); ctx.fill();
      } else if (kind === 'pipe') {
        ctx.fillStyle = th.dirt;
        ctx.fillRect(-13, -96, 26, 96);
        ctx.fillStyle = U.shade(th.dirt, 0.18);
        ctx.fillRect(-13, -96, 8, 96);
        ctx.fillStyle = th.dirt2;
        for (let k = 0; k < 4; k++) ctx.fillRect(-16, -88 + k * 24, 32, 8);
        ctx.fillStyle = U.rgba(th.accent, 0.55);
        ctx.beginPath(); ctx.arc(0, -100, 9, 0, 6.2832); ctx.fill();
      } else if (kind === 'crystal') {
        ctx.fillStyle = U.rgba(th.accent, 0.5);
        ctx.beginPath();
        ctx.moveTo(0, -70); ctx.lineTo(14, -22); ctx.lineTo(0, 0); ctx.lineTo(-14, -22);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = U.rgba('#ffffff', 0.4); ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
    }
  }

  /* ---------- מפל מים ---------- */
  function waterfall(ctx, th, camX, par, t) {
    const ox = camX * par;
    const sp = 1400;
    const i0 = Math.floor((ox - 200) / sp), i1 = Math.ceil((ox + G.W) / sp);
    for (let i = i0; i <= i1; i++) {
      const x = i * sp + hash(i, 31) * 700 - ox;
      const y0 = 210 + hash(i, 32) * 60;
      const h = 160 + hash(i, 33) * 90;
      const w = 34 + hash(i, 34) * 26;
      ctx.save();
      ctx.globalAlpha = 0.55;
      const g = ctx.createLinearGradient(x, y0, x, y0 + h);
      g.addColorStop(0, U.rgba('#ffffff', 0.85));
      g.addColorStop(1, U.rgba(th.water, 0.5));
      ctx.fillStyle = g;
      ctx.fillRect(x, y0, w, h);
      ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffffff';
      for (let k = 0; k < 5; k++) {
        const yy = y0 + U.wrap(t * 130 + k * 60 + hash(i, k) * 90, h);
        ctx.fillRect(x + 4 + hash(i, k + 9) * (w - 12), yy, 3, 22);
      }
      ctx.globalAlpha = 0.5;
      ctx.beginPath(); ctx.ellipse(x + w / 2, y0 + h, w * 0.9, 9, 0, 0, 6.2832);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }
  }

  /* ---------- שכבות אווירה (חלקיקים ברקע) ---------- */
  function ambient(ctx, th, camX, t, kind) {
    ctx.save();
    if (kind === 'snow') {
      for (let i = 0; i < 90; i++) {
        const sp2 = 40 + hash(i, 5) * 60;
        const x = U.wrap(hash(i, 6) * 1600 - camX * 0.25 + Math.sin(t * 0.7 + i) * 22, 1080) - 60;
        const y = U.wrap(hash(i, 7) * 600 + t * sp2, 620) - 40;
        ctx.globalAlpha = 0.35 + hash(i, 8) * 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(x, y, 1.4 + hash(i, 9) * 2.6, 0, 6.2832); ctx.fill();
      }
    } else if (kind === 'ember') {
      for (let i = 0; i < 60; i++) {
        const sp2 = 30 + hash(i, 5) * 50;
        const x = U.wrap(hash(i, 6) * 1600 - camX * 0.2 + Math.sin(t * 1.2 + i) * 26, 1080) - 60;
        const y = U.wrap(hash(i, 7) * 600 - t * sp2, 620) - 40;
        ctx.globalAlpha = 0.3 + Math.abs(Math.sin(t * 2 + i)) * 0.55;
        ctx.fillStyle = i % 3 ? '#ff9a3d' : '#ffd447';
        ctx.beginPath(); ctx.arc(x, y, 1.2 + hash(i, 9) * 2.2, 0, 6.2832); ctx.fill();
      }
    } else if (kind === 'firefly') {
      for (let i = 0; i < 45; i++) {
        const x = U.wrap(hash(i, 6) * 1600 - camX * 0.45 + Math.sin(t * 0.6 + i * 2) * 45, 1080) - 60;
        const y = 120 + hash(i, 7) * 380 + Math.cos(t * 0.8 + i) * 26;
        const a = 0.25 + Math.abs(Math.sin(t * 1.8 + i * 1.7)) * 0.7;
        ctx.globalAlpha = a;
        ctx.fillStyle = '#c8ff8a';
        ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.2832); ctx.fill();
        ctx.globalAlpha = a * 0.28;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.2832); ctx.fill();
      }
    } else if (kind === 'petal') {
      for (let i = 0; i < 20; i++) {
        const x = U.wrap(hash(i, 6) * 1600 - camX * 0.5 + Math.sin(t * 0.9 + i) * 60 + t * 26, 1080) - 60;
        const y = U.wrap(hash(i, 7) * 600 + t * (24 + hash(i, 8) * 26), 620) - 40;
        ctx.globalAlpha = 0.4;
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i);
        ctx.fillStyle = i % 2 ? '#ffe36a' : '#ffffff';
        ctx.beginPath(); ctx.ellipse(0, 0, 4.5, 2.4, 0, 0, 6.2832); ctx.fill();
        ctx.restore();
      }
    } else if (kind === 'spark') {
      for (let i = 0; i < 40; i++) {
        const x = U.wrap(hash(i, 6) * 1600 - camX * 0.3, 1080) - 60;
        const y = U.wrap(hash(i, 7) * 620 - t * (30 + hash(i, 8) * 40), 620) - 20;
        ctx.globalAlpha = 0.2 + Math.abs(Math.sin(t * 3 + i)) * 0.5;
        ctx.fillStyle = '#9ad8ff';
        ctx.fillRect(x, y, 1.6, 5);
      }
    }
    ctx.restore();
  }

  /* ================= הציור הראשי ================= */
  BG.draw = function (ctx, themeName, camX, camY, t, opt) {
    opt = opt || {};
    const th = G.THEMES[themeName] || G.THEMES.greenhill;
    const py = (camY || 0) * 0.12;

    sky(ctx, th);

    ctx.save();
    ctx.translate(0, -py);

    if (th.stars) stars(ctx, camX, t);

    /* שמש */
    if (themeName === 'space') {
      /* כוכב לכת גדול */
      const px = 720 - camX * 0.02, pyy = 150;
      const g = ctx.createRadialGradient(px - 26, pyy - 26, 8, px, pyy, 92);
      g.addColorStop(0, '#7fa8ff'); g.addColorStop(0.6, '#3a54b8'); g.addColorStop(1, '#141a4a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(px, pyy, 92, 0, 6.2832); ctx.fill();
      ctx.save();
      ctx.globalAlpha = 0.5; ctx.strokeStyle = '#a8c0ff'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(px, pyy, 138, 30, -0.34, 0, 6.2832); ctx.stroke();
      ctx.restore();
    } else if (themeName === 'lava') {
      sunGlow(ctx, th, 760 - camX * 0.015, 128, 190);
    } else if (themeName !== 'factory') {
      sunGlow(ctx, th, 168 - camX * 0.012, 96, 138);
    } else {
      sunGlow(ctx, th, 700 - camX * 0.015, 112, 160);
    }

    /* עננים רחוקים */
    clouds(ctx, th, camX, t, 0.045, 78, 1.0, 0.85, 11);
    clouds(ctx, th, camX, t, 0.09, 148, 0.7, 0.6, 21);

    /* גבעות */
    switch (themeName) {
      case 'greenhill':
        hills(ctx, camX, 0.16, 366, 300, 105, 190, th.farHill2, 41);
        hills(ctx, camX, 0.28, 398, 250, 80, 150, th.farHill, 51);
        trees(ctx, th, camX, 0.42, 408, 300, 0.8, 61, 'palm');
        hills(ctx, camX, 0.5, 436, 200, 62, 116, th.midHill, 71, true, U.rgba('#ffffff', 0.07));
        trees(ctx, th, camX, 0.74, 452, 240, 1.25, 81, 'palm');
        ambient(ctx, th, camX, t, 'petal');
        break;

      case 'factory':
        hills(ctx, camX, 0.16, 380, 340, 100, 170, th.farHill2, 41);
        trees(ctx, th, camX, 0.3, 396, 220, 0.8, 61, 'pipe');
        hills(ctx, camX, 0.34, 420, 260, 70, 130, th.farHill, 51);
        trees(ctx, th, camX, 0.55, 436, 190, 1.15, 71, 'pipe');
        hills(ctx, camX, 0.62, 452, 210, 55, 100, th.midHill, 81);
        ambient(ctx, th, camX, t, 'ember');
        break;

      case 'skyzone': {
        clouds(ctx, th, camX, t, 0.2, 250, 1.5, 0.75, 31);
        /* איים מרחפים */
        const ox = camX * 0.34, sp = 460;
        for (let i = Math.floor((ox - 300) / sp); i <= Math.ceil((ox + G.W + 300) / sp); i++) {
          const x = i * sp + hash(i, 91) * 300 - ox;
          const y = 200 + hash(i, 92) * 190;
          const w = 90 + hash(i, 93) * 90;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x - w / 2, y);
          ctx.lineTo(x + w / 2, y);
          ctx.quadraticCurveTo(x + w * 0.2, y + 58, x, y + 76);
          ctx.quadraticCurveTo(x - w * 0.24, y + 52, x - w / 2, y);
          ctx.closePath();
          ctx.fillStyle = th.dirt; ctx.fill();
          ctx.fillStyle = th.groundTop;
          ctx.beginPath(); U.roundRect(ctx, x - w / 2, y - 10, w, 16, 7); ctx.fill();
          ctx.restore();
        }
        clouds(ctx, th, camX, t, 0.55, 400, 1.9, 0.9, 41);
        break;
      }

      case 'forest':
        hills(ctx, camX, 0.16, 340, 320, 110, 200, th.farHill2, 41);
        trees(ctx, th, camX, 0.26, 380, 130, 0.62, 61, 'blob');
        hills(ctx, camX, 0.34, 400, 260, 80, 150, th.farHill, 51);
        trees(ctx, th, camX, 0.5, 428, 150, 0.95, 71, 'blob');
        hills(ctx, camX, 0.6, 448, 220, 60, 110, th.midHill, 81);
        trees(ctx, th, camX, 0.8, 462, 190, 1.35, 91, 'blob');
        ambient(ctx, th, camX, t, 'firefly');
        break;

      case 'ice':
        hills(ctx, camX, 0.14, 330, 340, 120, 210, th.farHill2, 41);
        hills(ctx, camX, 0.26, 390, 270, 90, 160, th.farHill, 51);
        trees(ctx, th, camX, 0.44, 420, 200, 0.85, 61, 'pine');
        hills(ctx, camX, 0.54, 442, 220, 60, 118, th.midHill, 71);
        trees(ctx, th, camX, 0.76, 456, 230, 1.3, 81, 'pine');
        ambient(ctx, th, camX, t, 'snow');
        break;

      case 'lava':
        hills(ctx, camX, 0.16, 350, 330, 110, 200, th.farHill2, 41);
        hills(ctx, camX, 0.3, 400, 260, 85, 155, th.farHill, 51);
        /* נהר לבה ברקע */
        ctx.save();
        ctx.globalAlpha = 0.85;
        const lg = ctx.createLinearGradient(0, 430, 0, 500);
        lg.addColorStop(0, '#ffd166'); lg.addColorStop(0.4, '#ff7a1f'); lg.addColorStop(1, '#a02008');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(-20, 470);
        for (let x = -20; x <= G.W + 20; x += 26) {
          ctx.lineTo(x, 462 + Math.sin(x * 0.03 + t * 2.2 - camX * 0.002) * 7);
        }
        ctx.lineTo(G.W + 20, 520); ctx.lineTo(-20, 520); ctx.closePath();
        ctx.fill();
        ctx.restore();
        hills(ctx, camX, 0.6, 456, 215, 55, 105, th.midHill, 81);
        ambient(ctx, th, camX, t, 'ember');
        break;

      case 'newyoke': {
        /* עיר ניאון — גורדי שחקים עם חלונות דולקים */
        const ox = camX * 0.16, sp = 150;
        for (let i = Math.floor((ox - 200) / sp); i <= Math.ceil((ox + G.W + 200) / sp); i++) {
          const x = i * sp - ox;
          const h = 150 + hash(i, 201) * 260;
          const w = 78 + hash(i, 202) * 54;
          ctx.fillStyle = th.farHill2;
          ctx.fillRect(x, 470 - h, w, h + 120);
        }
        const ox2 = camX * 0.34, sp2 = 190;
        for (let i = Math.floor((ox2 - 240) / sp2); i <= Math.ceil((ox2 + G.W + 240) / sp2); i++) {
          const x = i * sp2 - ox2;
          const h = 200 + hash(i, 203) * 250;
          const w = 96 + hash(i, 204) * 66;
          ctx.fillStyle = th.midHill;
          ctx.fillRect(x, 500 - h, w, h + 120);
          ctx.fillStyle = U.rgba(hash(i, 207) > 0.5 ? '#5de0ff' : '#ff4fd8', 0.55);
          for (let cy = 500 - h + 18; cy < 500 - 24; cy += 26) {
            for (let cx2 = x + 12; cx2 < x + w - 12; cx2 += 22) {
              if (hash(Math.round(cx2 * 3 + cy), 205) > 0.42) ctx.fillRect(cx2, cy, 9, 12);
            }
          }
          /* שלט ניאון */
          if (hash(i, 206) > 0.6) {
            ctx.save();
            ctx.globalAlpha = 0.6 + Math.sin(t * 3 + i) * 0.3;
            ctx.strokeStyle = '#ff4fd8'; ctx.lineWidth = 4;
            ctx.strokeRect(x + 14, 500 - h + 30, w - 28, 40);
            ctx.restore();
          }
        }
        ambient(ctx, th, camX, t, 'spark');
        break;
      }

      case 'noplace': {
        /* ים ואיי סלע עם מפרשים */
        ctx.save();
        const wg = ctx.createLinearGradient(0, 400, 0, G.H);
        wg.addColorStop(0, U.rgba(th.water, 0.85));
        wg.addColorStop(1, U.rgba('#123a63', 0.95));
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(-20, 430);
        for (let x = -20; x <= G.W + 20; x += 24) {
          ctx.lineTo(x, 424 + Math.sin(x * 0.02 + t * 1.6 - camX * 0.002) * 6);
        }
        ctx.lineTo(G.W + 20, G.H + 10); ctx.lineTo(-20, G.H + 10); ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          const yy = 448 + k * 22;
          for (let x = -20; x <= G.W + 20; x += 26) {
            const py2 = yy + Math.sin(x * 0.05 + t * (2 + k * 0.4) - camX * 0.004) * 4;
            if (x === -20) ctx.moveTo(x, py2); else ctx.lineTo(x, py2);
          }
          ctx.stroke();
        }
        ctx.restore();
        /* איי סלע צפים עם מפרשים */
        const oxn = camX * 0.30, spn = 430;
        for (let i = Math.floor((oxn - 300) / spn); i <= Math.ceil((oxn + G.W + 300) / spn); i++) {
          const x = i * spn + hash(i, 211) * 250 - oxn;
          const bob = Math.sin(t * 0.9 + i * 1.7) * 5;
          const y = 250 + hash(i, 212) * 130 + bob;
          const w = 96 + hash(i, 213) * 80;
          const sway = Math.sin(t * 1.5 + i) * 0.05;
          ctx.save();
          /* גוף הסלע */
          ctx.beginPath();
          ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
          ctx.quadraticCurveTo(x + w * 0.16, y + 54, x, y + 74);
          ctx.quadraticCurveTo(x - w * 0.22, y + 50, x - w / 2, y);
          ctx.closePath();
          const rg = ctx.createLinearGradient(x - w / 2, y, x + w * 0.4, y + 74);
          rg.addColorStop(0, th.dirt); rg.addColorStop(1, th.dirt2);
          ctx.fillStyle = rg; ctx.fill();
          /* סדקים */
          ctx.globalAlpha = 0.3; ctx.strokeStyle = th.dirtLine; ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(x - w * 0.16, y + 8); ctx.lineTo(x - w * 0.06, y + 30); ctx.lineTo(x - w * 0.16, y + 46);
          ctx.stroke();
          ctx.globalAlpha = 1;
          /* משטח עליון עם דשא */
          ctx.fillStyle = th.groundTop2;
          ctx.beginPath(); U.roundRect(ctx, x - w / 2, y - 7, w, 15, 6); ctx.fill();
          ctx.fillStyle = th.groundTop;
          ctx.beginPath(); U.roundRect(ctx, x - w / 2 + 2, y - 9, w - 4, 10, 5); ctx.fill();
          /* תורן, בום ומפרש מתוח */
          const my = y - 82 - hash(i, 215) * 14;
          ctx.strokeStyle = '#6b4f2a'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x, y - 4); ctx.lineTo(x, my); ctx.stroke();
          ctx.save();
          ctx.translate(x, my); ctx.rotate(sway);
          ctx.beginPath();
          ctx.moveTo(1, 2);
          ctx.quadraticCurveTo(w * 0.44, 22, w * 0.30, 52);
          ctx.quadraticCurveTo(w * 0.15, 46, 1, 50);
          ctx.closePath();
          const sc = hash(i, 214) > 0.5 ? '#f4ead6' : '#e8c9a0';
          ctx.fillStyle = sc; ctx.fill();
          ctx.globalAlpha = 0.35; ctx.fillStyle = '#8a6b42';
          ctx.beginPath();
          ctx.moveTo(1, 34); ctx.quadraticCurveTo(w * 0.22, 40, w * 0.31, 50);
          ctx.quadraticCurveTo(w * 0.15, 46, 1, 50); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = '#6b4f2a'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-2, 52); ctx.lineTo(w * 0.32, 52); ctx.stroke();
          /* דגלון */
          ctx.fillStyle = '#e8574a';
          ctx.beginPath();
          ctx.moveTo(1, -2); ctx.lineTo(22, 5); ctx.lineTo(1, 12); ctx.closePath(); ctx.fill();
          ctx.restore();
          ctx.restore();
        }
        clouds(ctx, th, camX, t, 0.5, 330, 1.5, 0.85, 51);
        break;
      }

      case 'boscage': {
        hills(ctx, camX, 0.15, 330, 320, 110, 200, th.farHill2, 41);
        trees(ctx, th, camX, 0.26, 372, 120, 0.7, 61, 'blob');
        hills(ctx, camX, 0.32, 392, 250, 85, 155, th.farHill, 51);
        trees(ctx, th, camX, 0.5, 424, 130, 1.05, 71, 'blob');
        hills(ctx, camX, 0.58, 446, 210, 60, 112, th.midHill, 81);
        trees(ctx, th, camX, 0.8, 460, 165, 1.45, 91, 'blob');
        /* גפנים תלויות מלמעלה */
        const oxv = camX * 0.62, spv = 120;
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = Math.floor((oxv - 160) / spv); i <= Math.ceil((oxv + G.W + 160) / spv); i++) {
          const x = i * spv + hash(i, 221) * 90 - oxv;
          const len = 90 + hash(i, 222) * 190;
          ctx.strokeStyle = U.rgba('#0e4a2e', 0.75);
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(x, -10);
          ctx.quadraticCurveTo(x + Math.sin(t * 0.7 + i) * 14, len * 0.6, x + Math.sin(t * 0.7 + i) * 22, len);
          ctx.stroke();
          ctx.fillStyle = hash(i, 223) > 0.6 ? '#c46bd8' : '#3fbf6a';
          ctx.beginPath();
          ctx.arc(x + Math.sin(t * 0.7 + i) * 22, len, 6.5, 0, 6.2832); ctx.fill();
        }
        ctx.restore();
        ambient(ctx, th, camX, t, 'firefly');
        break;
      }

      case 'space': {
        /* פאנלים של תחנת חלל */
        const ox2 = camX * 0.3, sp2 = 300;
        ctx.save();
        for (let i = Math.floor((ox2 - 200) / sp2); i <= Math.ceil((ox2 + G.W + 200) / sp2); i++) {
          const x = i * sp2 - ox2;
          ctx.fillStyle = 'rgba(40,48,110,.55)';
          ctx.fillRect(x, 300, 210, 240);
          ctx.fillStyle = 'rgba(120,160,255,.16)';
          for (let k = 0; k < 5; k++) {
            for (let j = 0; j < 3; j++) {
              if ((i + k + j) % 3 === 0) ctx.fillRect(x + 16 + k * 38, 320 + j * 62, 26, 40);
            }
          }
        }
        ctx.restore();
        hills(ctx, camX, 0.55, 460, 230, 50, 100, th.midHill, 81);
        ambient(ctx, th, camX, t, 'spark');
        break;
      }
    }

    ctx.restore();

    /* ערפול אווירי בתחתית */
    if (opt.haze !== false) {
      const hg = ctx.createLinearGradient(0, G.H - 130, 0, G.H);
      hg.addColorStop(0, U.rgba(th.sky[2], 0));
      hg.addColorStop(1, U.rgba(th.sky[2], 0.22));
      ctx.fillStyle = hg;
      ctx.fillRect(0, G.H - 130, G.W, 130);
    }
  };


  /* ============================================================
     שכבת חזית — עוברת לפני השחקן ונותנת עומק ותחושת מהירות
     נמשכת בקואורדינטות מסך, אחרי שהעולם צויר.
     ============================================================ */
  BG.foreground = function (ctx, themeName, camX, camY, t) {
    const th = G.THEMES[themeName] || G.THEMES.greenhill;
    const kind = th.fg || 'grass';
    const par = 1.42;
    const ox = camX * par;
    const py = (camY || 0) * 0.30;
    const sp = 340;
    const i0 = Math.floor((ox - 320) / sp), i1 = Math.ceil((ox + G.W + 320) / sp);

    ctx.save();
    ctx.translate(0, -py);
    for (let i = i0; i <= i1; i++) {
      const x = i * sp + hash(i, 101) * sp * 0.7 - ox;
      const sc = 0.85 + hash(i, 102) * 0.8;
      const yBase = G.H + 26 + hash(i, 103) * 30;
      ctx.save();
      ctx.translate(x, yBase);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 0.30 + hash(i, 104) * 0.16;

      if (kind === 'grass' || kind === 'leaf') {
        const col = kind === 'leaf' ? U.shade(th.tree, -0.55) : U.shade(th.groundTop2, -0.62);
        const n = 5;
        /* שתי מעברות — הרחבה חיוורת יוצרת קצה רך בלי מסנן יקר */
        for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = col;
        const grow = pass === 0 ? 5 : 0;
        const oldA = ctx.globalAlpha;
        if (pass === 0) ctx.globalAlpha = oldA * 0.45;
        for (let k = 0; k < n; k++) {
          const bx = (k - n / 2) * 34 + hash(i * 31 + k, 105) * 18;
          const h = 44 + hash(i * 31 + k, 106) * 54;
          const lean = (hash(i * 31 + k, 107) - 0.5) * 34 + Math.sin(t * 1.1 + i + k) * 6;
          ctx.beginPath();
          ctx.moveTo(bx - 24 - grow, 6);
          ctx.quadraticCurveTo(bx - 20 + lean * 0.4, -h * 0.85 - grow, bx + lean, -h - grow);
          ctx.quadraticCurveTo(bx + 22 + lean * 0.4, -h * 0.8 - grow, bx + 26 + grow, 6);
          ctx.closePath(); ctx.fill();
        }
        ctx.globalAlpha = oldA;
        }
      } else if (kind === 'ice') {
        ctx.fillStyle = U.shade(th.groundTop2, -0.34);
        for (let k = 0; k < 4; k++) {
          const bx = (k - 2) * 40 + hash(i * 31 + k, 105) * 24;
          const h = 70 + hash(i * 31 + k, 106) * 80;
          ctx.beginPath();
          ctx.moveTo(bx - 26, 0); ctx.lineTo(bx + (hash(i + k, 108) - 0.5) * 20, -h);
          ctx.lineTo(bx + 26, 0); ctx.closePath(); ctx.fill();
        }
      } else if (kind === 'ember') {
        ctx.fillStyle = U.shade(th.midHill2, -0.45);
        ctx.beginPath();
        ctx.moveTo(-90, 0);
        ctx.quadraticCurveTo(-52, -96, -8, -60);
        ctx.quadraticCurveTo(30, -128, 62, -44);
        ctx.quadraticCurveTo(84, -66, 96, 0);
        ctx.closePath(); ctx.fill();
      } else if (kind === 'pipe' || kind === 'panel') {
        ctx.fillStyle = U.shade(th.dirt2, -0.42);
        const w = 46 + hash(i, 109) * 40;
        const h = 90 + hash(i, 110) * 120;
        ctx.fillRect(-w / 2, -h, w, h);
        ctx.fillStyle = U.shade(th.dirt2, -0.18);
        for (let k = 0; k < 4; k++) ctx.fillRect(-w / 2 - 7, -h + 18 + k * 34, w + 14, 10);
      } else if (kind === 'cloud') {
        ctx.fillStyle = U.rgba('#ffffff', 0.55);
        ctx.beginPath();
        ctx.ellipse(0, -30, 110, 40, 0, 0, 6.2832);
        ctx.ellipse(-80, -14, 66, 28, 0, 0, 6.2832);
        ctx.ellipse(78, -18, 60, 26, 0, 0, 6.2832);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  /* ============================================================
     תאורת אווירה + ויניאטה — נותנות לכל עולם מזג אוויר משלו
     ============================================================ */
  BG.ambientLight = function (ctx, themeName, opt) {
    const th = G.THEMES[themeName] || G.THEMES.greenhill;
    opt = opt || {};
    const a = (th.lightA == null ? 0.08 : th.lightA) * (opt.strength == null ? 1 : opt.strength);
    if (a > 0.001) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = a;
      ctx.fillStyle = th.light || '#ffffff';
      ctx.fillRect(0, 0, G.W, G.H);
      ctx.restore();
    }
    if (opt.vignette !== false) {
      ctx.save();
      const g = ctx.createRadialGradient(G.W / 2, G.H * 0.46, G.H * 0.34, G.W / 2, G.H * 0.5, G.W * 0.74);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.68, 'rgba(0,0,0,0.06)');
      g.addColorStop(1, 'rgba(6,8,24,0.34)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, G.W, G.H);
      ctx.restore();
    }
  };

  /* ---------- ציור קרקע (משמש את השלבים) ---------- */
  BG.groundBlock = function (ctx, x, y, w, h, th, opt) {
    opt = opt || {};
    ctx.save();
    /* עפר */
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, th.dirt);
    g.addColorStop(1, th.dirt2);
    ctx.fillStyle = g;
    ctx.beginPath();
    U.roundRect(ctx, x, y, w, h, opt.radius == null ? 6 : opt.radius);
    ctx.fill();

    /* דוגמת עפר */
    ctx.save();
    ctx.beginPath(); U.roundRect(ctx, x, y, w, h, opt.radius == null ? 6 : opt.radius); ctx.clip();
    ctx.strokeStyle = U.rgba(th.dirtLine, 0.55);
    ctx.lineWidth = 3;
    const step = 34;
    for (let i = 0; i < Math.ceil(h / step) + 1; i++) {
      const yy = y + 22 + i * step;
      ctx.beginPath();
      for (let xx = x - 20; xx < x + w + 20; xx += 26) {
        const off = ((Math.floor(xx / 26) + i) % 2) * 8;
        ctx.moveTo(xx, yy + off);
        ctx.lineTo(xx + 15, yy + off);
      }
      ctx.stroke();
    }
    ctx.restore();

    /* משטח עליון */
    if (opt.top !== false) {
      const tg = ctx.createLinearGradient(0, y, 0, y + 18);
      tg.addColorStop(0, th.groundTop);
      tg.addColorStop(1, th.groundTop2);
      ctx.fillStyle = tg;
      ctx.beginPath();
      U.roundRect(ctx, x, y, w, 17, opt.radius == null ? 6 : opt.radius);
      ctx.fill();
      ctx.fillStyle = U.rgba('#ffffff', 0.22);
      ctx.fillRect(x + 3, y + 2.5, w - 6, 3);
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.fillRect(x + 1, y + 16, w - 2, 3.5);
      if (th.grass) {
        ctx.fillStyle = th.groundTop;
        for (let xx = x + 8; xx < x + w - 4; xx += 17) {
          const hh = 4 + ((Math.abs(Math.round(xx)) * 7919) % 5);
          ctx.beginPath();
          ctx.moveTo(xx, y + 1);
          ctx.quadraticCurveTo(xx + 3, y - hh, xx + 6, y + 1);
          ctx.closePath(); ctx.fill();
        }
      } else if (th.snowTop) {
        ctx.fillStyle = th.groundTop;
        for (let xx = x + 6; xx < x + w - 6; xx += 26) {
          ctx.beginPath();
          ctx.ellipse(xx, y + 1, 12, 5, 0, Math.PI, 0);
          ctx.fill();
        }
      }
    }
    /* קו מתאר — בלי תפרים אנכיים על קרקע רחבה */
    ctx.strokeStyle = 'rgba(20,16,40,.45)';
    ctx.lineWidth = 2;
    if (opt.outline === false) {
      ctx.beginPath(); ctx.moveTo(x - 1, y + 1); ctx.lineTo(x + w + 1, y + 1); ctx.stroke();
    } else {
      ctx.beginPath(); U.roundRect(ctx, x, y, w, h, opt.radius == null ? 6 : opt.radius); ctx.stroke();
    }
    ctx.restore();
  };
})(window.G);
