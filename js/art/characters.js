/* ============================================================
   ציור דמויות — הכל וקטורי, נוצר בקוד
   נקודת המוצא (0,0) של כל דמות היא מרכז כפות הרגליים.
   גובה בסיס ≈ 62 יחידות בקנה מידה 1.
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const OUT = 'rgba(20,17,42,.9)';

  /* מידות שלד */
  const HEAD_Y = -49, HEAD_R = 16.5;
  const BODY_Y = -29, BODY_RX = 10.5, BODY_RY = 11;
  const HIP_Y = -19, FOOT_Y = -6;

  function fo(ctx, fill, lw, stroke) {
    ctx.fillStyle = fill; ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = stroke || OUT; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  function shadow(ctx, w, a) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${a == null ? 0.24 : a})`;
    ctx.beginPath(); ctx.ellipse(0, 1, w, w * 0.26, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  /* ---------- חלקים ---------- */

  function glove(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    U.ellipse(ctx, 0, 0, r, r * 0.9, 0);
    fo(ctx, '#ffffff', 1.7, 'rgba(34,30,66,.6)');
    ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.42); ctx.lineTo(r * 0.85, r * 0.42);
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(130,140,180,.55)'; ctx.stroke();
    ctx.restore();
  }

  function shoe(ctx, x, y, sz, rot, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    ctx.moveTo(-sz * 0.78, -sz * 0.62);
    ctx.quadraticCurveTo(sz * 0.5, -sz * 0.86, sz * 1.16, -sz * 0.18);
    ctx.quadraticCurveTo(sz * 1.34, sz * 0.32, sz * 0.74, sz * 0.40);
    ctx.lineTo(-sz * 0.72, sz * 0.40);
    ctx.quadraticCurveTo(-sz * 1.08, sz * 0.06, -sz * 0.78, -sz * 0.62);
    ctx.closePath();
    fo(ctx, c.shoe, 1.9);
    ctx.beginPath();
    ctx.moveTo(-sz * 0.56, -sz * 0.10); ctx.lineTo(sz * 1.06, -sz * 0.08);
    ctx.lineTo(sz * 1.00, sz * 0.20); ctx.lineTo(-sz * 0.60, sz * 0.20);
    ctx.closePath();
    fo(ctx, '#ffffff', 1.1, 'rgba(34,30,66,.4)');
    ctx.beginPath(); ctx.arc(sz * 0.16, sz * 0.05, sz * 0.21, 0, 6.2832);
    fo(ctx, '#ffd447', 1, 'rgba(130,85,0,.6)');
    ctx.beginPath();
    U.roundRect(ctx, -sz * 0.84, sz * 0.32, sz * 2.02, sz * 0.36, sz * 0.17);
    fo(ctx, '#f4f4f8', 1.2, 'rgba(34,30,66,.5)');
    ctx.restore();
  }

  /* קוץ בודד: בסיס בזווית ang סביב הראש, אורך L */
  function spike(ctx, cx, cy, ang, L, w, fill, tip) {
    const bx = cx + Math.cos(ang) * 11.5, by = cy + Math.sin(ang) * 11.5;
    const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
    const tx = cx + Math.cos(ang) * L, ty = cy + Math.sin(ang) * L;
    ctx.beginPath();
    ctx.moveTo(bx + nx * w, by + ny * w);
    ctx.quadraticCurveTo(bx + Math.cos(ang) * L * 0.45 + nx * w * 0.75,
                         by + Math.sin(ang) * L * 0.45 + ny * w * 0.75, tx, ty);
    ctx.quadraticCurveTo(bx + Math.cos(ang) * L * 0.45 - nx * w * 0.75,
                         by + Math.sin(ang) * L * 0.45 - ny * w * 0.75,
                         bx - nx * w, by - ny * w);
    ctx.closePath();
    fo(ctx, fill, 1.9);
    if (tip) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bx + nx * w, by + ny * w);
      ctx.quadraticCurveTo(bx + Math.cos(ang) * L * 0.45 + nx * w * 0.75,
                           by + Math.sin(ang) * L * 0.45 + ny * w * 0.75, tx, ty);
      ctx.quadraticCurveTo(bx + Math.cos(ang) * L * 0.45 - nx * w * 0.75,
                           by + Math.sin(ang) * L * 0.45 - ny * w * 0.75,
                           bx - nx * w, by - ny * w);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = tip;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - Math.cos(ang) * L * 0.42 + nx * w, ty - Math.sin(ang) * L * 0.42 + ny * w);
      ctx.lineTo(tx - Math.cos(ang) * L * 0.42 - nx * w, ty - Math.sin(ang) * L * 0.42 - ny * w);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  /* קוצים אחוריים — סוחפים אחורה (שמאלה), הדמות מסתכלת ימינה */
  function quills(ctx, c) {
    const n = c.quills;
    if (!n) return;
    const cx = 0, cy = HEAD_Y;
    if (c.quillUp) {
      /* סילבר / שאדו — קוצים זקופים לאחור־מעלה */
      for (let i = 0; i < n; i++) {
        const f = n > 1 ? i / (n - 1) : 0.5;
        const ang = -2.05 - f * 1.15;
        const L = 24 + c.quillLen * 12 - Math.abs(f - 0.5) * 6;
        spike(ctx, cx, cy, ang, L, 7 - f * 1.4, c.body, c.stripes || null);
      }
    } else {
      for (let i = 0; i < n; i++) {
        const f = n > 1 ? i / (n - 1) : 0.5;
        const ang = -2.42 - f * 0.92;           /* מלמעלה־שמאל אל שמאל־מטה */
        const L = (24 + c.quillLen * 14) * (1 - Math.abs(f - 0.42) * 0.28);
        spike(ctx, cx, cy, ang, L, 7.6 - f * 1.5, c.body, null);
      }
    }
  }

  function foxTails(ctx, c, t, speed) {
    const sw = Math.sin(t * (5 + Math.min(speed, 400) * 0.02));
    for (let i = 0; i < 2; i++) {
      const a = -0.55 + i * 0.6 + sw * 0.22 * (i ? 1 : -1);
      ctx.save();
      ctx.translate(-9, BODY_Y - 4);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(-18, -14, -33, -5);
      ctx.quadraticCurveTo(-38, 2, -29, 8);
      ctx.quadraticCurveTo(-15, 14, 0, 7);
      ctx.closePath();
      fo(ctx, c.body, 1.9);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(-18, -14, -33, -5);
      ctx.quadraticCurveTo(-38, 2, -29, 8);
      ctx.quadraticCurveTo(-15, 14, 0, 7);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#fff4dc';
      ctx.beginPath(); ctx.ellipse(-32, 1, 12, 11, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      ctx.restore();
    }
  }

  function rabbitEars(ctx, c, t) {
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      ctx.save();
      ctx.translate(-2 + s * 8, HEAD_Y - 11);
      ctx.rotate(s * 0.42 + Math.sin(t * 2.1 + i) * 0.06);
      ctx.beginPath();
      ctx.moveTo(-4, 2);
      ctx.quadraticCurveTo(-9, -16, -3, -30);
      ctx.quadraticCurveTo(3, -36, 7, -28);
      ctx.quadraticCurveTo(10, -13, 5, 2);
      ctx.closePath();
      fo(ctx, c.body, 1.9);
      ctx.beginPath();
      ctx.moveTo(-0.5, -4); ctx.quadraticCurveTo(-3, -17, 0, -25);
      ctx.quadraticCurveTo(4, -18, 3, -4); ctx.closePath();
      fo(ctx, '#ffd7c8', 1, 'rgba(34,30,66,.25)');
      ctx.restore();
    }
  }

  function dreads(ctx, c) {
    for (let i = 0; i < 2; i++) {
      ctx.save();
      ctx.translate(-11, HEAD_Y - 6 + i * 12);
      ctx.rotate(-0.42 + i * 0.75);
      ctx.beginPath();
      ctx.moveTo(3, -8);
      ctx.quadraticCurveTo(-18, -10, -31, -1);
      ctx.quadraticCurveTo(-34, 2, -30, 5);
      ctx.quadraticCurveTo(-16, 11, 3, 8);
      ctx.closePath();
      fo(ctx, c.body, 1.8);
      ctx.beginPath(); ctx.arc(-29, 2, 3.4, 0, 6.2832);
      fo(ctx, c.bodyDark, 0);
      ctx.restore();
    }
  }

  /* ---------- ראש ---------- */
  function head(ctx, c, o) {
    const look = o.look || 0;

    /* אוזניים */
    if (c.kind !== 'rabbit') {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        ctx.save(); ctx.translate(-1 + s * 9.5, HEAD_Y - 14.5);
        ctx.beginPath();
        ctx.moveTo(-5.5, 5); ctx.lineTo(s * 1.5, -8.5); ctx.lineTo(6.5, 4);
        ctx.closePath();
        fo(ctx, c.body, 1.7);
        ctx.beginPath();
        ctx.moveTo(-2.6, 3.2); ctx.lineTo(s * 0.8, -3.6); ctx.lineTo(3.2, 2.6);
        ctx.closePath();
        fo(ctx, c.skinDark, 0);
        ctx.restore();
      }
    }

    /* גולגולת */
    U.ellipse(ctx, 0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0);
    fo(ctx, c.body, 2.1);

    /* פס אדום על המצח (שאדו) */
    if (c.stripes) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0, 0, 6.2832); ctx.clip();
      ctx.fillStyle = c.stripes;
      ctx.beginPath();
      ctx.ellipse(-9, HEAD_Y - 4, 5, 12, 0.25, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    /* חוטם */
    U.ellipse(ctx, 9.5, HEAD_Y + 5, 12.6, 10.2, -0.05);
    fo(ctx, c.skin, 1.9);
    ctx.save(); ctx.globalAlpha = 0.32;
    U.ellipse(ctx, 7, HEAD_Y + 1.5, 6.2, 3.4, -0.34); fo(ctx, '#ffffff', 0);
    ctx.restore();

    /* אף */
    ctx.beginPath(); ctx.arc(19.6, HEAD_Y + 2.6, 3.7, 0, 6.2832);
    fo(ctx, '#1d1a2e', 0);
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(18.4, HEAD_Y + 1.3, 1.3, 0, 6.2832); fo(ctx, '#fff', 0);
    ctx.restore();

    /* פה */
    ctx.beginPath();
    if (o.smile === 'big') {
      ctx.moveTo(11.5, HEAD_Y + 9.5);
      ctx.quadraticCurveTo(16.5, HEAD_Y + 15, 21, HEAD_Y + 9.5);
      ctx.lineWidth = 1.9;
    } else if (o.smile === 'sad') {
      ctx.moveTo(12, HEAD_Y + 13); ctx.quadraticCurveTo(16.8, HEAD_Y + 8.5, 21, HEAD_Y + 12.5);
      ctx.lineWidth = 1.8;
    } else if (o.smile === 'open') {
      ctx.ellipse(16.5, HEAD_Y + 11, 4.4, 3.6, 0, 0, 6.2832);
      fo(ctx, '#7a2030', 1.4, 'rgba(20,17,42,.7)');
      ctx.beginPath();
      ctx.moveTo(11.5, HEAD_Y + 9.5); ctx.quadraticCurveTo(16.5, HEAD_Y + 15, 21, HEAD_Y + 9.5);
      ctx.lineWidth = 1.9;
    } else {
      ctx.moveTo(12, HEAD_Y + 9.5); ctx.quadraticCurveTo(16, HEAD_Y + 13, 20.5, HEAD_Y + 9.5);
      ctx.lineWidth = 1.7;
    }
    ctx.strokeStyle = 'rgba(24,20,48,.85)'; ctx.lineCap = 'round'; ctx.stroke();

    /* עיניים */
    const ex = [2.2, 12.2], ey = HEAD_Y - 5.5;
    if (o.blink) {
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(ex[i] - 5.5, ey); ctx.quadraticCurveTo(ex[i], ey + 3.4, ex[i] + 5.5, ey);
        ctx.lineWidth = 2.1; ctx.strokeStyle = '#1d1a2e'; ctx.lineCap = 'round'; ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(ex[0], ey, 7.4, 9.6, -0.09, 0, 6.2832);
      ctx.ellipse(ex[1], ey, 7.8, 9.8, 0.05, 0, 6.2832);
      fo(ctx, '#ffffff', 1.7, 'rgba(34,30,66,.6)');
      for (let i = 0; i < 2; i++) {
        const px = ex[i] + 2.1 + look * 2.4;
        ctx.beginPath(); ctx.ellipse(px, ey + 1.2, 4.4, 5.8, 0, 0, 6.2832);
        fo(ctx, c.eye, 0);
        ctx.beginPath(); ctx.ellipse(px + 0.7, ey + 1.6, 2.3, 3.5, 0, 0, 6.2832);
        fo(ctx, '#15122a', 0);
        ctx.beginPath(); ctx.arc(px - 1, ey - 2.4, 1.6, 0, 6.2832);
        fo(ctx, '#ffffff', 0);
      }
    }

    if (o.brow) {
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(ex[i] - 6.5, ey - 9.5); ctx.lineTo(ex[i] + 5, ey - 6);
        ctx.lineWidth = 2.7; ctx.strokeStyle = c.bodyDark; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
  }

  /* ---------- רגל ---------- */
  function leg(ctx, c, hipX, footX, footY, rot, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(hipX, HIP_Y - 1);
    ctx.quadraticCurveTo((hipX + footX) / 2, (HIP_Y + footY) / 2 + 1, footX * 0.92, footY - 2.5);
    ctx.lineWidth = 7; ctx.strokeStyle = c.skin; ctx.lineCap = 'round'; ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(0,0,0,.10)';
    shoe(ctx, footX, footY, 6.4, rot || 0, c);
    ctx.restore();
  }

  /* ---------- דמות מלאה ---------- */
  function drawChar(ctx, id, x, y, o) {
    o = o || {};
    const c = G.CHARS[id] || G.CHARS.sonic;
    const s = o.scale == null ? 1 : o.scale;
    const facing = o.facing == null ? 1 : o.facing;
    const t = o.t || 0;
    const anim = o.anim || 'idle';
    const speed = Math.abs(o.speed || 0);

    ctx.save();
    ctx.translate(x, y);
    if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); shadow(ctx, 18, o.shadowA); ctx.restore(); }
    ctx.scale(s * facing, s);
    if (o.tilt) ctx.rotate(o.tilt);

    /* ----- כדור סיבוב ----- */
    if (anim === 'roll' || anim === 'jump') {
      ctx.translate(0, -24);
      spinBall(ctx, c, o.spin != null ? o.spin : t * 20, 21);
      ctx.restore();
      return;
    }

    const moving = anim === 'run' || anim === 'walk';
    const bob = moving ? Math.sin(t * (9 + Math.min(speed, 500) * 0.028)) * 1.7
                       : Math.sin(t * 2.3) * 1.2;
    ctx.translate(0, bob * 0.35);

    /* ----- שכבה אחורית ----- */
    if (c.kind === 'fox') foxTails(ctx, c, t, speed);
    if (c.kind === 'echidna') dreads(ctx, c);
    quills(ctx, c);
    if (c.kind === 'rabbit') rabbitEars(ctx, c, t);

    /* ----- יד אחורית ----- */
    let armB = Math.sin(t * 2.1) * 0.1;
    if (anim === 'run') armB = -1.15;
    else if (anim === 'skid') armB = -0.5;
    else if (anim === 'hurt') armB = -2.0;
    glove(ctx, -12 + Math.cos(armB) * -2, BODY_Y + 2 + Math.sin(armB) * 4, 5.2, armB);

    /* ----- רגליים (מאחורי הגוף כשעומדים) ----- */
    const legY = FOOT_Y;
    if (moving) {
      const rate = anim === 'run' ? (11 + Math.min(speed, 520) * 0.05) : 7;
      const ph = t * rate;
      if (speed > 230) {
        ctx.save(); ctx.globalAlpha = 0.3;
        U.ellipse(ctx, 0, legY - 1, 15, 9.5, 0); fo(ctx, '#ffffff', 0);
        ctx.restore();
      }
      for (let i = 1; i >= 0; i--) {
        const a = ph + i * Math.PI;
        const fx = Math.cos(a) * 12;
        const fy = legY + Math.sin(a) * 5.2 + 1.5;
        leg(ctx, c, i ? -3.5 : 3.5, fx, fy, Math.cos(a) * 0.26, i ? 0.85 : 1);
      }
    } else if (anim === 'skid') {
      leg(ctx, c, -3.5, -10, legY + 1, -0.32);
      leg(ctx, c, 3.5, 10, legY + 1, 0.16);
    } else if (anim === 'fall') {
      leg(ctx, c, -3.5, -10, legY - 3, -0.55);
      leg(ctx, c, 3.5, 9, legY + 2, 0.3);
    } else if (anim === 'hurt') {
      leg(ctx, c, -3.5, -12, legY - 5, -0.9);
      leg(ctx, c, 3.5, 11, legY - 1, 0.55);
    } else {
      leg(ctx, c, -3.5, -7.5, legY, -0.05);
      leg(ctx, c, 3.5, 7.5, legY, 0.05);
    }

    /* ----- גוף ----- */
    U.ellipse(ctx, 0, BODY_Y, BODY_RX, BODY_RY, 0);
    fo(ctx, c.body, 2.1);
    ctx.beginPath();
    ctx.ellipse(3.6, BODY_Y + 1, 7.4, 9.4, 0.07, -1.55, 1.75);
    ctx.lineTo(1.5, BODY_Y + 9); ctx.closePath();
    fo(ctx, c.chest || c.skin, 1.3, 'rgba(34,30,66,.35)');

    if (c.dress) {
      ctx.beginPath();
      ctx.moveTo(-10.5, BODY_Y + 2);
      ctx.quadraticCurveTo(-16, BODY_Y + 14, -12.5, BODY_Y + 17);
      ctx.lineTo(12.5, BODY_Y + 17);
      ctx.quadraticCurveTo(16, BODY_Y + 13, 10.5, BODY_Y + 2);
      ctx.closePath();
      fo(ctx, c.dress, 1.9);
      ctx.beginPath();
      ctx.moveTo(-12.6, BODY_Y + 15.4); ctx.lineTo(12.6, BODY_Y + 15.4);
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.stroke();
    }

    /* ----- ראש ----- */
    ctx.save();
    ctx.translate(0, bob * 0.5);
    if (anim === 'skid') ctx.rotate(-0.12);
    if (anim === 'hurt') ctx.rotate(0.1);
    head(ctx, c, {
      blink: o.blink != null ? o.blink : (Math.sin(t * 1.1 + id.length * 2) > 0.972),
      smile: o.smile || (anim === 'run' ? 'big' : anim === 'hurt' ? 'sad' : 'normal'),
      brow: o.brow != null ? o.brow : (id === 'shadow' || id === 'knuckles'),
      look: o.look
    });
    if (c.band) {
      ctx.beginPath();
      ctx.moveTo(-15.5, HEAD_Y - 10.5); ctx.quadraticCurveTo(0, HEAD_Y - 19, 14, HEAD_Y - 9.5);
      ctx.lineTo(13, HEAD_Y - 5.5); ctx.quadraticCurveTo(0, HEAD_Y - 13.5, -14.5, HEAD_Y - 6.5);
      ctx.closePath();
      fo(ctx, c.band, 1.6);
    }
    ctx.restore();

    /* ----- יד קדמית ----- */
    let armF = Math.sin(t * 2.1 + 1) * 0.1;
    if (anim === 'run') armF = -0.95;
    else if (anim === 'skid') armF = 0.9;
    else if (anim === 'hurt') armF = -2.4;
    if (o.armUp) {
      glove(ctx, 9, HEAD_Y - 6 - Math.abs(Math.sin(t * 4)) * 5, 5.7, 0.6);
    } else if (o.hammer && id === 'amy') {
      ctx.save();
      ctx.translate(13, BODY_Y + 1); ctx.rotate(-0.75 + Math.sin(t * 2.6) * 0.1);
      ctx.beginPath(); U.roundRect(ctx, -1.7, 0, 3.6, 27, 1.8);
      fo(ctx, '#d8d8e4', 1.2);
      ctx.beginPath(); U.roundRect(ctx, -10, -15, 20, 16, 4.5);
      fo(ctx, '#e0334f', 1.9);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillRect(-10, -10, 20, 5);
      ctx.restore();
      glove(ctx, 11, BODY_Y + 2, 5.7, 0);
    } else {
      glove(ctx, 10.5 + Math.cos(armF) * 2, BODY_Y + 2 + Math.sin(armF) * 4, 5.7, armF * 0.5);
      if (id === 'knuckles') {
        ctx.beginPath();
        ctx.moveTo(14.5, BODY_Y - 1); ctx.lineTo(20, BODY_Y + 1); ctx.lineTo(14.5, BODY_Y + 3.5);
        ctx.closePath(); fo(ctx, '#f4f4f8', 1.1, 'rgba(34,30,66,.5)');
      }
    }

    ctx.restore();
  }

  /* כדור סיבוב */
  function spinBall(ctx, c, spin, r) {
    ctx.save();
    ctx.rotate(spin);
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r * 0.66, -r * 0.40);
      ctx.lineTo(r * 1.34, -r * 0.04);
      ctx.lineTo(r * 0.66, r * 0.34);
      ctx.closePath();
      fo(ctx, c.bodyDark, 1.6);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832);
    fo(ctx, c.body, 2.3);
    ctx.lineWidth = 2.6; ctx.strokeStyle = U.rgba('#ffffff', 0.3);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.4 + i * 0.21), i * 1.7, i * 1.7 + 1.9);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.36, r * 0.26, 0, 6.2832);
    ctx.fillStyle = U.rgba('#ffffff', 0.24); ctx.fill();
    ctx.restore();
  }

  /* ---------- ד"ר אגמן ---------- */
  function drawEggman(ctx, x, y, o) {
    o = o || {};
    const s = o.scale == null ? 1 : o.scale;
    const t = o.t || 0;
    const facing = o.facing == null ? -1 : o.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * facing, s);
    if (o.tilt) ctx.rotate(o.tilt);

    const arm = Math.sin(t * 2.2) * 0.18;

    /* ידיים אחורה */
    ctx.save(); ctx.translate(-26, -46); ctx.rotate(-0.55 - arm);
    ctx.beginPath(); U.roundRect(ctx, -6, -5, 12, 24, 6); fo(ctx, '#c22f26', 1.9);
    ctx.beginPath(); U.roundRect(ctx, -6.5, 14, 13, 6, 3); fo(ctx, '#f5b81c', 1.4);
    ctx.beginPath(); ctx.arc(0, 26, 7, 0, 6.2832); fo(ctx, '#ffffff', 1.7, 'rgba(34,30,66,.55)');
    ctx.restore();

    /* רגליים */
    for (let i = 0; i < 2; i++) {
      const sx = i ? 1 : -1;
      ctx.beginPath(); U.roundRect(ctx, sx * 9 - 9, -14, 18, 12, 5);
      fo(ctx, '#2b2b3a', 1.8);
      ctx.beginPath(); U.roundRect(ctx, sx * 11 - 12, -5, 24, 7, 3.4);
      fo(ctx, '#4a4a5f', 1.5);
    }

    /* גוף ביצה */
    ctx.beginPath();
    ctx.ellipse(0, -40, 27, 29, 0, 0, 6.2832);
    const bg = ctx.createLinearGradient(-20, -66, 20, -14);
    bg.addColorStop(0, '#ef4a3c'); bg.addColorStop(1, '#b8261f');
    fo(ctx, bg, 2.3);
    /* רוכסן וכפתורים */
    ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(0, -14);
    ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(90,10,10,.45)'; ctx.stroke();
    ctx.fillStyle = '#f5d33c';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(5, -55 + i * 13, 2.8, 0, 6.2832); ctx.fill(); }
    /* צווארון צהוב */
    ctx.beginPath();
    ctx.moveTo(-15, -63); ctx.quadraticCurveTo(0, -53, 15, -63);
    ctx.quadraticCurveTo(0, -58, -15, -63); ctx.closePath();
    fo(ctx, '#f5b81c', 1.5);

    /* יד קדמית */
    ctx.save(); ctx.translate(25, -46); ctx.rotate(0.5 + arm);
    ctx.beginPath(); U.roundRect(ctx, -6, -5, 12, 24, 6); fo(ctx, '#ef4a3c', 1.9);
    ctx.beginPath(); U.roundRect(ctx, -6.5, 14, 13, 6, 3); fo(ctx, '#f5b81c', 1.4);
    ctx.beginPath(); ctx.arc(0, 26, 7, 0, 6.2832); fo(ctx, '#ffffff', 1.7, 'rgba(34,30,66,.55)');
    ctx.restore();

    /* ראש */
    const hy = -86;
    ctx.beginPath(); ctx.ellipse(0, hy, 19, 17.5, 0, 0, 6.2832);
    fo(ctx, '#f3c793', 2.1);
    ctx.save(); ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.ellipse(-6, hy - 9, 8, 4, -0.3, 0, 6.2832); fo(ctx, '#fff', 0);
    ctx.restore();
    /* אף גדול */
    ctx.beginPath(); ctx.ellipse(17, hy + 2, 8, 6.2, 0.25, 0, 6.2832);
    fo(ctx, '#f0bb85', 1.9);
    /* משקפי מגן כחולים */
    ctx.beginPath(); U.roundRect(ctx, -19, hy - 13, 34, 9, 4);
    fo(ctx, '#33333f', 1.6);
    ctx.beginPath(); ctx.ellipse(6, hy - 5, 10, 7.5, 0, 0, 6.2832);
    fo(ctx, o.angry ? '#ff5a4a' : '#5ec8f0', 1.8, 'rgba(34,30,66,.65)');
    ctx.save(); ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.ellipse(2.5, hy - 7.5, 3.4, 2.2, -0.4, 0, 6.2832); fo(ctx, '#fff', 0);
    ctx.restore();
    if (o.angry) {
      ctx.beginPath(); ctx.moveTo(-2, hy - 12); ctx.lineTo(14, hy - 7);
      ctx.lineWidth = 3; ctx.strokeStyle = '#8a1a12'; ctx.lineCap = 'round'; ctx.stroke();
    }
    /* שפם ענק */
    const my = hy + 12;
    ctx.beginPath();
    ctx.moveTo(0, my - 4);
    ctx.quadraticCurveTo(-12, my - 9, -27, my - 2);
    ctx.quadraticCurveTo(-35, my + 4, -25, my + 7);
    ctx.quadraticCurveTo(-10, my + 10, 0, my + 2);
    ctx.quadraticCurveTo(10, my + 10, 25, my + 7);
    ctx.quadraticCurveTo(35, my + 4, 27, my - 2);
    ctx.quadraticCurveTo(12, my - 9, 0, my - 4);
    ctx.closePath();
    fo(ctx, '#c8571f', 2.1);
    ctx.save(); ctx.globalAlpha = 0.28; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, my - 2); ctx.quadraticCurveTo(-17, my - 4, -24, my + 1);
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, my - 2); ctx.quadraticCurveTo(17, my - 4, 24, my + 1);
    ctx.stroke();
    ctx.restore();
    /* פה מציץ מתחת לשפם */
    ctx.beginPath();
    if (o.angry) { ctx.moveTo(-7, my + 12); ctx.quadraticCurveTo(0, my + 7, 8, my + 12); }
    else { ctx.moveTo(-7, my + 9); ctx.quadraticCurveTo(0, my + 15, 8, my + 9); }
    ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(60,25,15,.8)'; ctx.lineCap = 'round'; ctx.stroke();

    ctx.restore();
  }

  /* ---------- רכב הריחוף ---------- */
  function drawEggmobile(ctx, x, y, o) {
    o = o || {};
    const s = o.scale == null ? 1 : o.scale;
    const t = o.t || 0;
    const facing = o.facing == null ? -1 : o.facing;
    const hover = Math.sin(t * 2.6) * 3;

    ctx.save();
    ctx.translate(x, y + hover);
    ctx.scale(s, s);

    const fl = 9 + Math.sin(t * 24) * 5;
    for (let i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(i * 21, 24);
      const grad = ctx.createLinearGradient(0, 0, 0, fl + 16);
      grad.addColorStop(0, 'rgba(255,240,150,.95)');
      grad.addColorStop(0.45, 'rgba(255,150,40,.75)');
      grad.addColorStop(1, 'rgba(255,60,20,0)');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, fl + 18, 8, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    /* אגמן יושב */
    ctx.save();
    ctx.scale(facing, 1);
    ctx.translate(0, 22); ctx.scale(0.62, 0.62);
    drawEggman(ctx, 0, 0, { t, facing: 1, angry: o.angry, scale: 1 });
    ctx.restore();

    /* קערת הרחפן */
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.quadraticCurveTo(-46, 26, 0, 29);
    ctx.quadraticCurveTo(46, 26, 42, -4);
    ctx.closePath();
    const gg = ctx.createLinearGradient(0, -6, 0, 29);
    gg.addColorStop(0, '#ffe066'); gg.addColorStop(0.6, '#f0b400'); gg.addColorStop(1, '#b57c05');
    fo(ctx, gg, 2.4);
    ctx.beginPath(); U.roundRect(ctx, -41, 1, 82, 8, 4);
    fo(ctx, '#d9382e', 1.4);
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(i * 14, 18, 3.2, 0, 6.2832);
      ctx.fillStyle = (Math.floor(t * 6) + i) % 3 === 0 ? '#ff5a4a' : '#7a2a20';
      ctx.fill();
    }
    ctx.restore();
  }

  /* ---------- רובוטים ---------- */
  function drawBadnik(ctx, type, x, y, t, o) {
    o = o || {};
    const s = o.scale == null ? 1 : o.scale;
    const facing = o.facing == null ? -1 : o.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s * facing, s);

    if (type === 'motobug') {
      shadow(ctx, 17, 0.2);
      ctx.save(); ctx.translate(0, -10); ctx.rotate(t * 9 * (o.spin == null ? 1 : o.spin));
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, 6.2832); fo(ctx, '#33333f', 1.9);
      ctx.strokeStyle = '#9aa0bb'; ctx.lineWidth = 2.2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(i * 2.1) * 7.6, Math.sin(i * 2.1) * 7.6); ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, -21, 17, 13, 0, Math.PI, 0);
      ctx.lineTo(17, -13); ctx.lineTo(-17, -13); ctx.closePath();
      const g = ctx.createLinearGradient(0, -34, 0, -13);
      g.addColorStop(0, '#f2513f'); g.addColorStop(1, '#b32a1e');
      fo(ctx, g, 2.1);
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -13);
      ctx.lineWidth = 1.7; ctx.strokeStyle = 'rgba(40,15,15,.5)'; ctx.stroke();
      ctx.fillStyle = 'rgba(40,15,15,.35)';
      for (let i = -1; i <= 1; i += 2) { ctx.beginPath(); ctx.arc(i * 8, -25, 2.4, 0, 6.2832); ctx.fill(); }
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath(); ctx.arc(10, -24 + i * 5, 3.6, 0, 6.2832);
        fo(ctx, '#ffe36a', 1.2, 'rgba(70,35,10,.6)');
        ctx.beginPath(); ctx.arc(11, -24 + i * 5, 1.6, 0, 6.2832); fo(ctx, '#2a1a10', 0);
      }
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(12, -31); ctx.quadraticCurveTo(21, -37, 23, -32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(11, -33); ctx.quadraticCurveTo(19, -41, 25, -40); ctx.stroke();

    } else if (type === 'buzzer') {
      const w = Math.abs(Math.sin(t * 38));
      ctx.save(); ctx.globalAlpha = 0.42;
      ctx.beginPath(); ctx.ellipse(-2, -22, 13, 3 + w * 4, -0.45, 0, 6.2832); fo(ctx, '#dff2ff', 0);
      ctx.beginPath(); ctx.ellipse(4, -22, 11, 3 + (1 - w) * 4, 0.35, 0, 6.2832); fo(ctx, '#dff2ff', 0);
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, -14, 16, 10, 0, 0, 6.2832);
      fo(ctx, '#f2c422', 2);
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, -14, 16, 10, 0, 0, 6.2832); ctx.clip();
      ctx.fillStyle = '#2b2b3a';
      ctx.fillRect(-6, -26, 5, 26); ctx.fillRect(3, -26, 5, 26);
      ctx.restore();
      ctx.beginPath(); ctx.arc(14, -15, 6.5, 0, 6.2832); fo(ctx, '#c9d4e0', 1.7);
      ctx.beginPath(); ctx.arc(16, -16, 2.6, 0, 6.2832); fo(ctx, '#ff5a4a', 1.1);
      ctx.beginPath(); ctx.moveTo(-20, -15); ctx.lineTo(-29, -12.5); ctx.lineTo(-20, -10);
      ctx.closePath(); fo(ctx, '#9aa0bb', 1.2);

    } else if (type === 'crab') {
      shadow(ctx, 18, 0.2);
      const legPh = Math.sin(t * 6);
      for (let i = -1; i <= 1; i += 2) {
        for (let j = 0; j < 2; j++) {
          ctx.beginPath();
          ctx.moveTo(i * 8, -9);
          ctx.lineTo(i * (15 + j * 5), -2 + legPh * i * 2);
          ctx.lineWidth = 2.8; ctx.strokeStyle = '#2b2b3a'; ctx.lineCap = 'round'; ctx.stroke();
        }
      }
      ctx.beginPath(); ctx.ellipse(0, -18, 18, 12, 0, 0, 6.2832);
      const cg = ctx.createLinearGradient(0, -30, 0, -6);
      cg.addColorStop(0, '#f2793f'); cg.addColorStop(1, '#c04a20');
      fo(ctx, cg, 2);
      for (let i = -1; i <= 1; i += 2) {
        ctx.save(); ctx.translate(i * 22, -22); ctx.rotate(i * legPh * 0.22);
        ctx.beginPath(); U.roundRect(ctx, -7, -6, 14, 12, 4);
        fo(ctx, '#e2643a', 1.8);
        ctx.beginPath(); ctx.moveTo(-2, -7); ctx.lineTo(7, -11); ctx.lineTo(7, -2);
        ctx.closePath(); fo(ctx, '#c94a24', 1.2);
        ctx.restore();
      }
      for (let i = -1; i <= 1; i += 2) {
        ctx.beginPath(); ctx.moveTo(i * 6, -24); ctx.lineTo(i * 7, -30);
        ctx.lineWidth = 2; ctx.strokeStyle = '#2b2b3a'; ctx.stroke();
        ctx.beginPath(); ctx.arc(i * 7, -32, 3.8, 0, 6.2832);
        fo(ctx, '#ffe36a', 1.2, 'rgba(70,35,10,.6)');
        ctx.beginPath(); ctx.arc(i * 7, -32, 1.7, 0, 6.2832); fo(ctx, '#2a1a10', 0);
      }

    } else if (type === 'racer') {
      shadow(ctx, 19, 0.2);
      ctx.save(); ctx.translate(0, -11); ctx.rotate(t * 16);
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, 6.2832); fo(ctx, '#2b2b3a', 2);
      ctx.strokeStyle = '#a8b0d8'; ctx.lineWidth = 2.3;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(i * 1.57) * 8.6, Math.sin(i * 1.57) * 8.6); ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-20, -22); ctx.quadraticCurveTo(0, -40, 20, -22);
      ctx.quadraticCurveTo(22, -13, 0, -13); ctx.quadraticCurveTo(-22, -13, -20, -22);
      ctx.closePath();
      const rg = ctx.createLinearGradient(0, -40, 0, -13);
      rg.addColorStop(0, '#7b8cf0'); rg.addColorStop(1, '#3f4bb0');
      fo(ctx, rg, 2.1);
      ctx.beginPath(); ctx.ellipse(8, -27, 7.5, 5.5, -0.2, 0, 6.2832);
      fo(ctx, '#8ef0ff', 1.5, 'rgba(20,30,60,.6)');
      ctx.beginPath(); ctx.moveTo(-17, -30); ctx.lineTo(-30, -35); ctx.lineTo(-17, -22);
      ctx.closePath(); fo(ctx, '#ff9a3d', 1.2);
      ctx.beginPath(); ctx.arc(-6, -33, 2.2, 0, 6.2832);
      ctx.fillStyle = Math.floor(t * 8) % 2 ? '#ff5a4a' : '#5c2018'; ctx.fill();
    }
    ctx.restore();
  }

  function drawTrapped(ctx, id, x, y, t) {
    ctx.save();
    ctx.translate(x, y);
    drawChar(ctx, id, 0, 0, {
      t, scale: 0.66, facing: 1, anim: 'idle', smile: 'sad', shadow: false,
      look: Math.sin(t * 1.4) * 0.5
    });
    ctx.restore();
  }

  G.Art = G.Art || {};
  G.Art.char = drawChar;
  G.Art.spinBall = spinBall;
  G.Art.eggman = drawEggman;
  G.Art.eggmobile = drawEggmobile;
  G.Art.badnik = drawBadnik;
  G.Art.trapped = drawTrapped;
  G.Art.shoe = shoe;
  G.Art.glove = glove;
  G.Art.fo = fo;
  G.Art.HEAD_Y = HEAD_Y;
})(window.G);
