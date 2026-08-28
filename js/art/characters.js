/* ============================================================
   ציור דמויות — הכל וקטורי, נוצר בקוד.
   לכל דמות צללית משלה: קוצים, אוזניים, זנבות, נעליים וסימני גוף.
   נקודת המוצא (0,0) היא מרכז כפות הרגליים. גובה בסיס ≈ 66 יחידות.
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const OUT = 'rgba(20,17,42,.9)';

  const HEAD_Y = -53, HEAD_R = 14.6;
  const BODY_Y = -29, BODY_RY = 12;
  const HIP_Y = -19, FOOT_Y = -6;

  /* מילוי עם הצללה עדינה — נותן לדמות נפח במקום מראה שטוח */
  /* מטמון גרדיאנטים — יצירה מחדש בכל פריים גרמה לגמגומי איסוף זבל */
  function gcache(ctx, key, make) {
    let m = ctx.__gcache;
    if (!m) { m = ctx.__gcache = new Map(); }
    let g = m.get(key);
    if (!g) {
      if (m.size > 400) m.clear();
      g = make();
      m.set(key, g);
    }
    return g;
  }

  /* מילוי עם הצללה עדינה — נותן לדמות נפח במקום מראה שטוח */
  function lit(ctx, col, x0, y0, x1, y1) {
    const key = 'L' + col + '|' + (x0 | 0) + ',' + (y0 | 0) + ',' + (x1 | 0) + ',' + (y1 | 0);
    return gcache(ctx, key, function () {
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, U.shade(col, 0.30));
      g.addColorStop(0.50, col);
      g.addColorStop(1, U.shade(col, -0.26));
      return g;
    });
  }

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

  /* ============ זרוע ============ */
  function arm(ctx, c, sx, sy, gx, gy) {
    const col = c.arm === 'skin' ? c.skin : c.body;
    const mx = (sx + gx) / 2, my = (sy + gy) / 2 + 2.2;
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(mx, my, gx, gy);
    ctx.lineWidth = 8.4; ctx.strokeStyle = OUT; ctx.stroke();
    ctx.lineWidth = 5.6; ctx.strokeStyle = col; ctx.stroke();
    ctx.lineWidth = 2.0; ctx.strokeStyle = U.rgba('#ffffff', 0.16);
    ctx.beginPath();
    ctx.moveTo(sx, sy - 1.4);
    ctx.quadraticCurveTo(mx, my - 1.8, gx, gy - 1.4);
    ctx.stroke();
    ctx.restore();
  }

  /* ============ כפפות ============ */
  function glove(ctx, x, y, r, rot, c, big) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    if (big) {
      /* כפפות ענק של נאקלס עם שני דוקרנים */
      ctx.beginPath();
      ctx.moveTo(-r * 1.1, -r * 0.5); ctx.lineTo(r * 0.5, -r * 1.05);
      ctx.lineTo(r * 1.5, -r * 0.2); ctx.lineTo(r * 0.5, r * 1.05);
      ctx.lineTo(-r * 1.1, r * 0.6);
      ctx.closePath();
      fo(ctx, '#ffffff', 1.8, 'rgba(34,30,66,.6)');
      ctx.beginPath();
      ctx.moveTo(r * 0.9, -r * 0.62); ctx.lineTo(r * 2.0, -r * 0.42); ctx.lineTo(r * 1.05, -r * 0.06);
      ctx.closePath(); fo(ctx, '#f0f2f8', 1.4, 'rgba(34,30,66,.55)');
      ctx.beginPath();
      ctx.moveTo(r * 0.9, r * 0.10); ctx.lineTo(r * 2.0, r * 0.30); ctx.lineTo(r * 1.0, r * 0.62);
      ctx.closePath(); fo(ctx, '#f0f2f8', 1.4, 'rgba(34,30,66,.55)');
    } else {
      U.ellipse(ctx, 0, 0, r, r * 0.9, 0);
      fo(ctx, '#ffffff', 1.7, 'rgba(34,30,66,.6)');
      ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.42); ctx.lineTo(r * 0.85, r * 0.42);
      ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(130,140,180,.55)'; ctx.stroke();
    }
    /* חפת זהב (איימי / סילבר / שאדו) */
    if (c && c.cuffs) {
      ctx.beginPath(); U.roundRect(ctx, -r * 1.05, r * 0.42, r * 2.1, r * 0.62, r * 0.3);
      fo(ctx, c.cuffs, 1.4, 'rgba(90,60,0,.6)');
      if (c.cuffAccent) {
        ctx.beginPath(); U.roundRect(ctx, -r * 0.9, r * 0.56, r * 1.8, r * 0.2, r * 0.1);
        fo(ctx, c.cuffAccent, 0);
      }
    }
    ctx.restore();
  }

  /* ============ נעליים ============ */
  function shoe(ctx, x, y, sz, rot, c) {
    const style = c.shoes || 'sneaker';
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);

    if (style === 'boot') {
      /* מגף של איימי */
      ctx.beginPath();
      ctx.moveTo(-sz * 0.62, -sz * 1.55);
      ctx.lineTo(sz * 0.62, -sz * 1.55);
      ctx.quadraticCurveTo(sz * 0.78, -sz * 0.3, sz * 1.22, -sz * 0.18);
      ctx.quadraticCurveTo(sz * 1.38, sz * 0.30, sz * 0.78, sz * 0.40);
      ctx.lineTo(-sz * 0.70, sz * 0.40);
      ctx.quadraticCurveTo(-sz * 0.92, sz * 0.0, -sz * 0.62, -sz * 1.55);
      ctx.closePath();
      fo(ctx, c.shoe, 1.9);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.74, -sz * 1.86, sz * 1.5, sz * 0.5, sz * 0.2);
      fo(ctx, '#ffffff', 1.4, 'rgba(34,30,66,.45)');
      ctx.beginPath();
      ctx.moveTo(sz * 0.05, -sz * 1.4); ctx.lineTo(sz * 0.40, -sz * 1.4);
      ctx.lineTo(sz * 0.72, sz * 0.3); ctx.lineTo(sz * 0.30, sz * 0.3);
      ctx.closePath(); fo(ctx, '#ffffff', 0);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.82, sz * 0.34, sz * 2.06, sz * 0.34, sz * 0.16);
      fo(ctx, '#8f93a6', 1.2, 'rgba(34,30,66,.5)');

    } else if (style === 'skate') {
      /* נעלי ריחוף של שאדו */
      ctx.beginPath();
      ctx.moveTo(-sz * 0.80, -sz * 0.62);
      ctx.quadraticCurveTo(sz * 0.5, -sz * 0.9, sz * 1.20, -sz * 0.16);
      ctx.quadraticCurveTo(sz * 1.36, sz * 0.34, sz * 0.76, sz * 0.42);
      ctx.lineTo(-sz * 0.74, sz * 0.42);
      ctx.quadraticCurveTo(-sz * 1.08, sz * 0.06, -sz * 0.80, -sz * 0.62);
      ctx.closePath();
      fo(ctx, '#f4f4f8', 1.9);
      ctx.beginPath();
      ctx.moveTo(-sz * 0.80, -sz * 0.62);
      ctx.quadraticCurveTo(sz * 0.3, -sz * 0.88, sz * 0.95, -sz * 0.42);
      ctx.lineTo(sz * 0.5, sz * 0.02); ctx.lineTo(-sz * 0.76, sz * 0.02);
      ctx.closePath();
      fo(ctx, c.shoe, 1.5);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.9, -sz * 1.02, sz * 1.72, sz * 0.44, sz * 0.2);
      fo(ctx, '#ffd447', 1.3, 'rgba(90,60,0,.6)');
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.86, sz * 0.34, sz * 2.14, sz * 0.36, sz * 0.17);
      fo(ctx, '#33333f', 1.2);
      ctx.beginPath(); ctx.arc(sz * 0.5, sz * 0.52, sz * 0.17, 0, 6.2832);
      fo(ctx, '#3fe0e8', 0);

    } else if (style === 'silverBoot') {
      ctx.beginPath();
      ctx.moveTo(-sz * 0.66, -sz * 1.35);
      ctx.lineTo(sz * 0.60, -sz * 1.35);
      ctx.quadraticCurveTo(sz * 0.8, -sz * 0.3, sz * 1.26, -sz * 0.16);
      ctx.quadraticCurveTo(sz * 1.42, sz * 0.32, sz * 0.80, sz * 0.42);
      ctx.lineTo(-sz * 0.72, sz * 0.42);
      ctx.quadraticCurveTo(-sz * 0.96, sz * 0.0, -sz * 0.66, -sz * 1.35);
      ctx.closePath();
      fo(ctx, c.shoe, 1.9);
      ctx.beginPath();
      ctx.moveTo(sz * 0.32, -sz * 0.5);
      ctx.quadraticCurveTo(sz * 1.3, -sz * 0.2, sz * 1.34, sz * 0.1);
      ctx.quadraticCurveTo(sz * 1.2, sz * 0.42, sz * 0.5, sz * 0.42);
      ctx.closePath(); fo(ctx, '#2ec5cf', 1.2);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.80, -sz * 1.62, sz * 1.56, sz * 0.48, sz * 0.22);
      fo(ctx, '#ffd447', 1.4, 'rgba(90,60,0,.6)');
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.62, -sz * 1.5, sz * 1.2, sz * 0.16, sz * 0.08);
      fo(ctx, '#3fe0e8', 0);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.84, sz * 0.34, sz * 2.16, sz * 0.36, sz * 0.17);
      fo(ctx, '#d8dce8', 1.2, 'rgba(34,30,66,.5)');

    } else if (style === 'knux') {
      ctx.beginPath();
      ctx.moveTo(-sz * 0.82, -sz * 0.66);
      ctx.quadraticCurveTo(sz * 0.5, -sz * 0.94, sz * 1.24, -sz * 0.18);
      ctx.quadraticCurveTo(sz * 1.42, sz * 0.34, sz * 0.80, sz * 0.42);
      ctx.lineTo(-sz * 0.76, sz * 0.42);
      ctx.quadraticCurveTo(-sz * 1.12, sz * 0.06, -sz * 0.82, -sz * 0.66);
      ctx.closePath();
      fo(ctx, c.shoe, 1.9);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.7, -sz * 0.18, sz * 1.9, sz * 0.34, sz * 0.14);
      fo(ctx, '#ffd447', 1.2, 'rgba(90,60,0,.55)');
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.94, -sz * 1.02, sz * 1.7, sz * 0.46, sz * 0.2);
      fo(ctx, '#2e8b45', 1.4);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.88, sz * 0.34, sz * 2.2, sz * 0.38, sz * 0.18);
      fo(ctx, '#9aa0b4', 1.2, 'rgba(34,30,66,.5)');

    } else if (style === 'cream') {
      ctx.beginPath();
      ctx.moveTo(-sz * 0.80, -sz * 0.56);
      ctx.quadraticCurveTo(sz * 0.5, -sz * 0.86, sz * 1.18, -sz * 0.14);
      ctx.quadraticCurveTo(sz * 1.34, sz * 0.34, sz * 0.76, sz * 0.42);
      ctx.lineTo(-sz * 0.74, sz * 0.42);
      ctx.quadraticCurveTo(-sz * 1.06, sz * 0.06, -sz * 0.80, -sz * 0.56);
      ctx.closePath();
      fo(ctx, c.shoe, 1.9);
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.62, -sz * 0.14, sz * 1.7, sz * 0.32, sz * 0.15);
      fo(ctx, '#ffffff', 1.1, 'rgba(34,30,66,.4)');
      ctx.beginPath(); U.roundRect(ctx, -sz * 0.84, sz * 0.34, sz * 2.06, sz * 0.36, sz * 0.17);
      fo(ctx, '#f4f4f8', 1.2, 'rgba(34,30,66,.5)');

    } else {
      /* נעל ספורט קלאסית */
      ctx.beginPath();
      ctx.moveTo(-sz * 0.78, -sz * 0.62);
      ctx.quadraticCurveTo(sz * 0.5, -sz * 0.86, sz * 1.16, -sz * 0.18);
      ctx.quadraticCurveTo(sz * 1.34, sz * 0.32, sz * 0.74, sz * 0.40);
      ctx.lineTo(-sz * 0.72, sz * 0.40);
      ctx.quadraticCurveTo(-sz * 1.08, sz * 0.06, -sz * 0.78, -sz * 0.62);
      ctx.closePath();
      fo(ctx, lit(ctx, c.shoe, -sz, -sz, sz, sz * 0.5), 1.9);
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
      if (c.sockCuff) {
        ctx.beginPath(); U.roundRect(ctx, -sz * 0.86, -sz * 1.02, sz * 1.62, sz * 0.46, sz * 0.22);
        fo(ctx, '#ffffff', 1.4, 'rgba(34,30,66,.45)');
      }
    }
    ctx.restore();
  }

  /* ============ קוץ בודד ============ */
  function quill(ctx, cx, cy, ang, L, w, fill, stripe) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const nx = -sa, ny = ca;
    const bx = cx + ca * 9, by = cy + sa * 9;
    const tx = cx + ca * L, ty = cy + sa * L;
    const mx = cx + ca * L * 0.55, my = cy + sa * L * 0.55;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(bx + nx * w, by + ny * w);
      ctx.quadraticCurveTo(mx + nx * w * 0.86, my + ny * w * 0.86, tx, ty);
      ctx.quadraticCurveTo(mx - nx * w * 0.86, my - ny * w * 0.86, bx - nx * w, by - ny * w);
      ctx.closePath();
    };
    path();
    const qg = gcache(ctx, 'Q' + fill + '|' + (bx | 0) + ',' + (by | 0) + ',' + (tx | 0) + ',' + (ty | 0), () => {
      const g = ctx.createLinearGradient(bx, by, tx, ty);
      g.addColorStop(0, U.shade(fill, -0.12));
      g.addColorStop(0.5, fill);
      g.addColorStop(1, U.shade(fill, 0.14));
      return g;
    });
    fo(ctx, qg, 2.1);

    /* פאות — מישור עליון בהיר ומישור תחתון כהה, עם קו הפרדה חד */
    const inner = stripe ? 0.28 : 0.50;
    ctx.beginPath();
    ctx.moveTo(bx + nx * w, by + ny * w);
    ctx.quadraticCurveTo(mx + nx * w * 0.90, my + ny * w * 0.90, tx, ty);
    ctx.quadraticCurveTo(mx + nx * w * inner * 0.9, my + ny * w * inner * 0.9,
                         bx + nx * w * inner, by + ny * w * inner);
    ctx.closePath();
    ctx.fillStyle = stripe || U.shade(fill, 0.21);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - nx * w, by - ny * w);
    ctx.quadraticCurveTo(mx - nx * w * 0.90, my - ny * w * 0.90, tx, ty);
    ctx.quadraticCurveTo(mx - nx * w * 0.58, my - ny * w * 0.58, bx - nx * w * 0.62, by - ny * w * 0.62);
    ctx.closePath();
    ctx.fillStyle = U.shade(fill, -0.24);
    ctx.fill();

    /* קו מתאר חוזר — הפאות לא בולעות את הצללית */
    path();
    ctx.lineWidth = 2.1; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
  }

  /* ============ סגנונות שיער / קוצים ============ */
  function hairBack(ctx, c) {
    const cx = 0, cy = HEAD_Y;
    switch (c.quills) {

      case 'back': {                       /* סוניק — קוצים ארוכים אחורה */
        const n = c.quillN || 3;
        for (let i = 0; i < n; i++) {
          const f = n > 1 ? i / (n - 1) : 0.5;
          const ang = -2.62 - f * 0.72;
          const L = (c.quillLen || 44) * (1 - Math.abs(f - 0.38) * 0.20);
          quill(ctx, cx + 2, cy + 2, ang, L, 11.4 - f * 2.4, c.body);
        }
        break;
      }

      case 'fanUp': {                      /* שאדו — מניפה כלפי מעלה עם פסים */
        const n = c.quillN || 5;
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1);
          const ang = -3.08 + f * 1.86;
          const L = (c.quillLen || 38) * (0.80 + Math.sin(f * Math.PI) * 0.34);
          quill(ctx, cx, cy - 2, ang, L, 10.2 - Math.abs(f - 0.5) * 3.0, c.body, c.stripe);
        }
        break;
      }

      case 'fanFwd': {                     /* סילבר — 2 קוצים אחורה */
        quill(ctx, cx, cy, -3.02, 34, 9.4, c.body);
        quill(ctx, cx, cy + 4, 2.80, 29, 8.2, c.body);
        break;
      }

      case 'bob': {                        /* איימי — תספורת עגולה */
        for (let i = 0; i < 3; i++) {
          const ang = -2.74 - i * 0.48;
          quill(ctx, -3, cy + 3, ang, 32 - i * 3, 9.0, c.body);
        }
        ctx.beginPath();
        ctx.ellipse(-4, cy + 3, HEAD_R + 4.2, HEAD_R + 3.0, 0, 0, 6.2832);
        fo(ctx, c.body, 1.9);
        break;
      }

      case 'dreads': {                     /* נאקלס — דרדלוקים */
        for (let i = 0; i < 2; i++) {
          ctx.save();
          ctx.translate(-5, cy - 6 + i * 15);
          ctx.rotate(-0.06 - i * 0.56);
          ctx.scale(i ? 0.84 : 1, i ? 0.92 : 1);
          ctx.beginPath();
          ctx.moveTo(5, -8.5);
          ctx.quadraticCurveTo(-12, -10.5, -27, -5.5);
          ctx.quadraticCurveTo(-35, -1.5, -32, 1.5);
          ctx.quadraticCurveTo(-21, 5.5, -9, 6.5);
          ctx.quadraticCurveTo(0, 7.5, 5, 7);
          ctx.closePath();
          fo(ctx, c.body, 2.2);
          ctx.fillStyle = U.shade(c.body, 0.20);
          ctx.beginPath();
          ctx.moveTo(4, -7.4); ctx.quadraticCurveTo(-12, -9.4, -29, -3.6);
          ctx.quadraticCurveTo(-12, -3.6, 4, -2); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        break;
      }

      case 'lopEars': {                    /* קרים — אוזניים ארוכות שנופלות */
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          ctx.save();
          ctx.translate(-1 + s * 8, cy - 12);
          ctx.rotate(s * (0.30 + (c._flap || 0)));
          ctx.beginPath();
          ctx.moveTo(-5.5, 0);
          ctx.quadraticCurveTo(-13, -14, -6, -25);
          ctx.quadraticCurveTo(2, -31, 7, -22);
          ctx.quadraticCurveTo(11, -6, 13, 12);
          ctx.quadraticCurveTo(15, 30, 8, 38);
          ctx.quadraticCurveTo(1, 42, -2, 34);
          ctx.quadraticCurveTo(-4, 18, -5.5, 0);
          ctx.closePath();
          fo(ctx, c.body, 1.9);
          ctx.beginPath();
          ctx.moveTo(-1, -18); ctx.quadraticCurveTo(4, -12, 6, 6);
          ctx.quadraticCurveTo(8, 24, 4, 32);
          ctx.quadraticCurveTo(0, 26, -1, 8);
          ctx.closePath();
          fo(ctx, '#ffd7c8', 1, 'rgba(34,30,66,.22)');
          ctx.restore();
        }
        break;
      }
    }
  }

  /* קוצים / פוני שמצוירים לפני הראש */
  function hairFront(ctx, c, t) {
    if (c.quills === 'fanFwd') {           /* סילבר — מניפה קדימה מעל המצח */
      const n = c.quillN || 5;
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const ang = -2.30 + f * 1.42;
        const L = (c.quillLen || 33) * (0.86 + Math.sin(f * Math.PI) * 0.26);
        quill(ctx, 1, HEAD_Y - 2, ang, L, 9.6 - Math.abs(f - 0.5) * 2.6, c.body);
      }
    } else if (c.bangs) {                  /* טיילס — פוני פרווה */
      for (let i = 0; i < c.bangs; i++) {
        const f = i / (c.bangs - 1);
        const ang = -2.16 + f * 1.00;
        quill(ctx, 1, HEAD_Y - 6, ang, 22 - Math.abs(f - 0.5) * 5, 8.0, c.body);
      }
    } else if (c.quills === 'bob') {       /* איימי — קוץ קדמי */
      quill(ctx, 3, HEAD_Y - 8, -1.42, 19, 6.2, c.body);
    } else if (c.quills === 'dreads') {    /* נאקלס — כתר דוקרני */
      quill(ctx, 0, HEAD_Y - 7, -1.86, 19, 8.0, c.body);
      quill(ctx, 4, HEAD_Y - 6, -1.34, 17, 7.2, c.body);
    }
  }

  /* ============ זנבות של טיילס ============ */
  function tailShape(ctx, c) {
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.quadraticCurveTo(-14, -14, -27, -8);
      ctx.quadraticCurveTo(-35, -2, -28, 6);
      ctx.quadraticCurveTo(-14, 14, 0, 7);
      ctx.closePath();
    };
    path(); fo(ctx, c.body, 1.9);
    ctx.fillStyle = '#fff6e4';
    ctx.beginPath();
    ctx.moveTo(-21, -8.4);
    ctx.quadraticCurveTo(-33, -6, -32, 0);
    ctx.quadraticCurveTo(-31, 6, -20, 8.4);
    ctx.quadraticCurveTo(-24, 0, -21, -8.4);
    ctx.closePath(); ctx.fill();
  }

  /* זנבות מכניים של ניין — ארבעה, ממתכת, עם קצה זוהר */
  function mechTails(ctx, c, t, speed, spin) {
    const n = 4;
    const sw = Math.sin(t * (spin ? 26 : 4));
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1);
      const a = -1.02 + f * 1.30 + (spin ? Math.sin(t * 22 + i) * 0.30 : sw * 0.10 * (i % 2 ? 1 : -1));
      ctx.save();
      ctx.translate(-8, BODY_Y - 2);
      ctx.rotate(a);
      /* חוליות */
      for (let k = 0; k < 4; k++) {
        const x = -8 - k * 8.4;
        const w = 7.4 - k * 1.0;
        ctx.beginPath();
        U.roundRect(ctx, x - 4.6, -w, 9.2, w * 2, 2.6);
        fo(ctx, k % 2 ? U.shade(c.body, 0.16) : c.body, 1.7);
      }
      /* קצה כתום זוהר */
      ctx.beginPath(); ctx.ellipse(-41, 0, 5.4, 4.4, 0, 0, 6.2832);
      fo(ctx, c.shoe, 1.6);
      ctx.save();
      ctx.globalAlpha = 0.45 + Math.abs(Math.sin(t * 8 + i)) * 0.35;
      ctx.beginPath(); ctx.arc(-41, 0, 8.5, 0, 6.2832);
      ctx.fillStyle = U.rgba('#ffb04a', 0.5); ctx.fill();
      ctx.restore();
      ctx.restore();
    }
    if (spin) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = '#ffb04a';
      ctx.beginPath(); ctx.ellipse(-26, BODY_Y - 2, 30, 20, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }
  }

  function twinTails(ctx, c, t, speed, spin) {
    if (c.mechTails) { mechTails(ctx, c, t, speed, spin); return; }
    if (spin) {
      /* מסוק! שני הזנבות מסתובבים מהר עם טשטוש */
      const rot = t * 24;
      ctx.save();
      ctx.translate(-7, BODY_Y - 3);
      /* דיסקת טשטוש */
      ctx.save();
      ctx.globalAlpha = 0.26;
      ctx.fillStyle = c.bodyLight;
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 13, 0, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#fff6e4';
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 9, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      /* שתי "להבים" — קנה מידה לפי הזווית נותן תחושת סיבוב תלת־ממדי */
      for (let i = 0; i < 2; i++) {
        const a = rot + i * Math.PI;
        const k = Math.cos(a);
        if (Math.abs(k) < 0.06) continue;
        ctx.save();
        ctx.translate(0, Math.sin(a) * 4);
        ctx.scale(k, 0.92);
        ctx.rotate(Math.sin(a) * 0.12);
        tailShape(ctx, c);
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    const sw = Math.sin(t * (5 + Math.min(speed, 400) * 0.02));
    for (let i = 0; i < 2; i++) {
      const a = -1.05 + i * 0.80 + sw * 0.16 * (i ? 1 : -1);
      ctx.save();
      ctx.translate(-8, BODY_Y - 2);
      ctx.rotate(a);
      tailShape(ctx, c);
      ctx.restore();
    }
  }

  /* ============ אוזניים ============ */
  function ears(ctx, c) {
    if (c.quills === 'lopEars') return;
    const big = !!c.twinTails;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      ctx.save(); ctx.translate(-1 + s * 9, HEAD_Y - 13);
      const h = big ? 12 : 8.5, w = big ? 6.5 : 5.5;
      ctx.beginPath();
      ctx.moveTo(-w, 5); ctx.lineTo(s * 1.5, -h); ctx.lineTo(w + 1, 4);
      ctx.closePath();
      fo(ctx, c.body, 1.7);
      ctx.beginPath();
      ctx.moveTo(-w * 0.48, 3.2); ctx.lineTo(s * 0.8, -h * 0.46); ctx.lineTo(w * 0.58, 2.6);
      ctx.closePath();
      fo(ctx, c.skinDark, 0);
      ctx.restore();
    }
  }

  /* ============ ראש ============ */
  function head(ctx, c, o) {
    const look = o.look || 0;
    const hs = c.headScale || 1;

    ctx.save();
    if (hs !== 1) { ctx.translate(0, HEAD_Y); ctx.scale(hs, hs); ctx.translate(0, -HEAD_Y); }

    ears(ctx, c);

    U.ellipse(ctx, 0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0);
    fo(ctx, lit(ctx, c.body, -HEAD_R, HEAD_Y - HEAD_R, HEAD_R * 0.7, HEAD_Y + HEAD_R), 2.6);
    /* מישור עליון בהיר — עדשה שנשארת בתוך הגולגולת, בלי clip יקר */
    ctx.save();
    ctx.fillStyle = U.shade(c.body, 0.13);
    ctx.beginPath();
    ctx.ellipse(0, HEAD_Y, HEAD_R - 1, HEAD_R * 0.96 - 1, 0, Math.PI, 0);
    ctx.quadraticCurveTo(0, HEAD_Y - 3.5, -(HEAD_R - 1), HEAD_Y);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 4.2; ctx.strokeStyle = U.shade(c.body, 0.66);
    ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R - 1.7, HEAD_R * 0.96 - 1.7, 0, 3.45, 5.65);
    ctx.stroke();
    ctx.restore();

    /* חוטם */
    ctx.save();
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#0a0820';
    ctx.beginPath(); ctx.ellipse(7.4, HEAD_Y + 6.4, 11.6, 9.6, -0.05, 0, 6.2832); ctx.fill();
    ctx.restore();
    U.ellipse(ctx, 8.8, HEAD_Y + 4.6, 11.4, 9.3, -0.05);
    fo(ctx, lit(ctx, c.skin, 0, HEAD_Y - 5, 20, HEAD_Y + 15), 1.9);
    ctx.save(); ctx.globalAlpha = 0.32;
    U.ellipse(ctx, 6.4, HEAD_Y + 1.2, 5.6, 3.0, -0.34); fo(ctx, '#ffffff', 0);
    ctx.restore();

    ctx.beginPath(); ctx.arc(18.2, HEAD_Y + 2.3, 3.4, 0, 6.2832);
    fo(ctx, '#1d1a2e', 0);
    ctx.save(); ctx.globalAlpha = 0.55;
    ctx.beginPath(); ctx.arc(17.2, HEAD_Y + 1.1, 1.2, 0, 6.2832); fo(ctx, '#fff', 0);
    ctx.restore();

    /* פה */
    ctx.beginPath();
    if (o.smile === 'big') {
      ctx.moveTo(10.6, HEAD_Y + 8.6);
      ctx.quadraticCurveTo(15.2, HEAD_Y + 13.6, 19.4, HEAD_Y + 8.6);
      ctx.lineWidth = 1.9;
    } else if (o.smile === 'sad') {
      ctx.moveTo(11.1, HEAD_Y + 11.8); ctx.quadraticCurveTo(15.5, HEAD_Y + 7.7, 19.4, HEAD_Y + 11.3);
      ctx.lineWidth = 1.8;
    } else {
      ctx.moveTo(11.1, HEAD_Y + 8.6); ctx.quadraticCurveTo(14.8, HEAD_Y + 11.8, 18.9, HEAD_Y + 8.6);
      ctx.lineWidth = 1.7;
    }
    ctx.strokeStyle = 'rgba(24,20,48,.85)'; ctx.lineCap = 'round'; ctx.stroke();

    /* עיניים */
    const ex = [2.0, 11.0], ey = HEAD_Y - 4.4;
    if (o.blink) {
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(ex[i] - 6.1, ey - 0.6); ctx.quadraticCurveTo(ex[i], ey - 6.4, ex[i] + 6.1, ey - 0.6);
        ctx.lineWidth = 2.8; ctx.strokeStyle = '#1d1a2e'; ctx.lineCap = 'round'; ctx.stroke();
      }
    } else {
      ctx.beginPath();
      ctx.ellipse(ex[0], ey, 6.6, 8.5, -0.09, 0, 6.2832);
      ctx.ellipse(ex[1], ey, 6.9, 8.7, 0.05, 0, 6.2832);
      fo(ctx, '#ffffff', 1.8, 'rgba(34,30,66,.62)');
      for (let i = 0; i < 2; i++) {
        const px = ex[i] + 2.1 + look * 2.4;
        ctx.beginPath(); ctx.ellipse(px, ey + 1.1, 3.9, 5.1, 0, 0, 6.2832);
        fo(ctx, c.eye, 0);
        ctx.beginPath(); ctx.ellipse(px + 0.6, ey + 1.5, 2.0, 3.1, 0, 0, 6.2832);
        fo(ctx, '#15122a', 0);
        ctx.beginPath(); ctx.arc(px - 0.9, ey - 2.2, 1.4, 0, 6.2832);
        fo(ctx, '#ffffff', 0);
      }
      /* עפעף עליון — קשת עבה לאורך שפת העין */
      ctx.save();
      ctx.lineWidth = 3.2; ctx.strokeStyle = U.shade(c.body, -0.12);
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(ex[i], ey, 6.6 - 1.4, 8.5 - 1.4, i ? 0.05 : -0.09, 3.5, 5.6);
        ctx.stroke();
      }
      ctx.restore();
      /* ריסים */
      if (c.lashes) {
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#2a2036'; ctx.lineCap = 'round';
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.moveTo(ex[i] - 5.9, ey - 5.9); ctx.lineTo(ex[i] - 8.5, ey - 8.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ex[i] - 3.9, ey - 7.6); ctx.lineTo(ex[i] - 5.2, ey - 11.0);
          ctx.stroke();
        }
      }
    }

    if (o.brow) {
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(ex[i] - 5.8, ey - 8.4); ctx.lineTo(ex[i] + 4.5, ey - 5.4);
        ctx.lineWidth = 2.7; ctx.strokeStyle = c.bodyDark; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ============ אביזרי ראש של גרסאות השאטרספייס ============ */
  function gear(ctx, c, t) {
    if (c.goggles) {
      ctx.beginPath();
      U.roundRect(ctx, -15, HEAD_Y - 15, 30, 6.5, 3);
      fo(ctx, '#3a3f52', 1.6);
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.ellipse(-6 + i * 12, HEAD_Y - 17.5, 6.2, 5.2, 0, 0, 6.2832);
        fo(ctx, '#2a2e3d', 1.8);
        ctx.beginPath();
        ctx.ellipse(-6 + i * 12, HEAD_Y - 17.5, 4.0, 3.2, 0, 0, 6.2832);
        fo(ctx, '#7fe8ff', 1.1, 'rgba(20,30,60,.6)');
        ctx.save(); ctx.globalAlpha = 0.6;
        ctx.beginPath(); ctx.ellipse(-7.6 + i * 12, HEAD_Y - 18.8, 1.6, 1.1, -0.4, 0, 6.2832);
        fo(ctx, '#fff', 0); ctx.restore();
      }
    }
    if (c.pirate) {
      /* רטייה */
      ctx.beginPath();
      ctx.moveTo(-13, HEAD_Y - 12); ctx.lineTo(9, HEAD_Y - 8);
      ctx.lineWidth = 2.4; ctx.strokeStyle = '#22202e'; ctx.stroke();
      ctx.beginPath();
      U.roundRect(ctx, -1.5, HEAD_Y - 11, 11, 10, 3);
      fo(ctx, '#22202e', 1.4);
      /* כובע פיראטים */
      ctx.beginPath();
      ctx.moveTo(-19, HEAD_Y - 12);
      ctx.quadraticCurveTo(-14, HEAD_Y - 30, 2, HEAD_Y - 27);
      ctx.quadraticCurveTo(17, HEAD_Y - 30, 20, HEAD_Y - 12);
      ctx.quadraticCurveTo(2, HEAD_Y - 19, -19, HEAD_Y - 12);
      ctx.closePath();
      fo(ctx, '#2e2740', 2.1);
      ctx.beginPath(); ctx.arc(3, HEAD_Y - 22, 3.2, 0, 6.2832);
      fo(ctx, '#f0f2f8', 0);
      ctx.fillStyle = '#f0f2f8';
      ctx.fillRect(-0.6, HEAD_Y - 20.5, 7.2, 1.6);
      ctx.fillRect(2.2, HEAD_Y - 23.4, 1.6, 7.2);
    }
    if (c.leafCrown) {
      for (let i = 0; i < 5; i++) {
        const f = i / 4;
        const a = -2.55 + f * 1.5;
        ctx.save();
        ctx.translate(Math.cos(a) * 13, HEAD_Y - 4 + Math.sin(a) * 13);
        ctx.rotate(a + 1.57 + Math.sin(t * 2 + i) * 0.06);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-6, -7, 0, -15);
        ctx.quadraticCurveTo(6, -7, 0, 0);
        ctx.closePath();
        fo(ctx, i % 2 ? '#5ea83c' : '#7fc94e', 1.5, 'rgba(20,50,15,.6)');
        ctx.restore();
      }
    }
  }

  /* ============ רגל ============ */
  function leg(ctx, c, hipX, footX, footY, rot, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(hipX, HIP_Y - 1);
    ctx.quadraticCurveTo((hipX + footX) / 2, (HIP_Y + footY) / 2 + 1, footX * 0.92, footY - 2.5);
    ctx.lineWidth = 9.4; ctx.strokeStyle = OUT;
    ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hipX, HIP_Y - 1);
    ctx.quadraticCurveTo((hipX + footX) / 2, (HIP_Y + footY) / 2 + 1, footX * 0.92, footY - 2.5);
    ctx.lineWidth = 6.6; ctx.strokeStyle = c.dress ? c.bodyLight : (c.arm === 'skin' ? c.skin : c.body);
    ctx.lineCap = 'round'; ctx.stroke();
    shoe(ctx, footX, footY, 6.9, rot || 0, c);
    ctx.restore();
  }

  /* ============ צ'יז — החבר של קרים ============ */
  function chao(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 2.4) * 3);
    /* כנפיים */
    for (let i = -1; i <= 1; i += 2) {
      ctx.save(); ctx.translate(i * 10, -2); ctx.rotate(i * (0.3 + Math.sin(t * 14) * 0.25));
      ctx.beginPath(); ctx.ellipse(i * 4, 0, 6, 4, 0, 0, 6.2832);
      fo(ctx, '#dff2ff', 1.2, 'rgba(34,30,66,.4)');
      ctx.restore();
    }
    /* גוף */
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 9.5, 0, 0, 6.2832);
    fo(ctx, '#eaf6ff', 1.7);
    /* עיניים */
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(i * 3.4, -1.5, 1.8, 2.4, 0, 0, 6.2832);
      fo(ctx, '#2c2c3a', 0);
    }
    ctx.beginPath(); ctx.moveTo(-2.4, 3); ctx.quadraticCurveTo(0, 5.4, 2.4, 3);
    ctx.lineWidth = 1.3; ctx.strokeStyle = 'rgba(34,30,66,.7)'; ctx.lineCap = 'round'; ctx.stroke();
    /* פפיון */
    ctx.beginPath();
    ctx.moveTo(-6, 7); ctx.lineTo(-1, 9.5); ctx.lineTo(-6, 12); ctx.closePath();
    ctx.moveTo(6, 7); ctx.lineTo(1, 9.5); ctx.lineTo(6, 12); ctx.closePath();
    fo(ctx, '#e04b5b', 1.2);
    /* כדור מרחף */
    ctx.beginPath(); ctx.moveTo(0, -9.5); ctx.lineTo(0, -14);
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#9fd4f0'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -17.5, 4, 0, 6.2832);
    fo(ctx, '#ffd447', 1.3, 'rgba(120,80,0,.5)');
    ctx.restore();
  }

  /* ============ הדמות המלאה ============ */
  function drawChar(ctx, id, x, y, o) {
    o = o || {};
    const c = G.CHARS[id] || G.CHARS.sonic;
    const s = (o.scale == null ? 1 : o.scale) * (c.scale || 1);
    const facing = o.facing == null ? 1 : o.facing;
    const t = o.t || 0;
    const anim = o.anim || 'idle';
    const speed = Math.abs(o.speed || 0);
    const bodyRX = c.bodyW || 11.6;

    ctx.save();
    ctx.translate(x, y);
    if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); shadow(ctx, 18, o.shadowA); ctx.restore(); }
    ctx.scale(s * facing, s);
    if (o.squash) {
      const q = U.clamp(o.squash, -0.55, 0.55);
      ctx.scale(1 + q * 0.34, 1 - q * 0.34);
    }
    if (o.tilt) ctx.rotate(o.tilt);

    /* ----- צללית זולה לשובל התנועה ----- */
    if (o.ghost) {
      ctx.fillStyle = c.body;
      if (anim === 'roll' || anim === 'jump') {
        ctx.beginPath(); ctx.arc(0, -24, 22, 0, 6.2832); ctx.fill();
      } else {
        const n = c.quillN || 3;
        for (let i = 0; i < n; i++) {
          const f = n > 1 ? i / (n - 1) : 0.5;
          const ang = (c.quills === 'fanUp' ? -3.0 + f * 1.8 : -2.5 - f * 0.9);
          const L = (c.quillLen || 34);
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang + 1.4) * 8, HEAD_Y + Math.sin(ang + 1.4) * 8);
          ctx.lineTo(Math.cos(ang) * L, HEAD_Y + Math.sin(ang) * L);
          ctx.lineTo(Math.cos(ang - 1.4) * 8, HEAD_Y + Math.sin(ang - 1.4) * 8);
          ctx.closePath(); ctx.fill();
        }
        ctx.beginPath(); ctx.ellipse(0, BODY_Y, bodyRX, BODY_RY, 0, 0, 6.2832); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0, 0, 6.2832); ctx.fill();
        ctx.fillStyle = c.skin;
        ctx.beginPath(); ctx.ellipse(8.8, HEAD_Y + 4.6, 11.4, 9.3, 0, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
      return;
    }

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
    if (c.twinTails) twinTails(ctx, c, t, speed, o.fly === 'hover');
    c._flap = o.fly === 'slowFall' ? Math.sin(t * 16) * 0.42 : 0;
    hairBack(ctx, c);

    /* ----- יד אחורית ----- */
    let armB = Math.sin(t * 2.1) * 0.1;
    if (anim === 'run') armB = -1.15;
    else if (anim === 'skid') armB = -0.5;
    else if (anim === 'hurt') armB = -2.0;
    if (o.fly === 'glide') armB = -1.75;          /* נאקלס פורש ידיים */
    if (o.fly === 'float') armB = -1.25;
    {
      const gx = -15 + Math.cos(armB) * -2, gy = BODY_Y + 2 + Math.sin(armB) * 4;
      arm(ctx, c, -7, BODY_Y - 5, gx, gy);
      glove(ctx, gx, gy, 5.9, armB, c, c.mitts);
    }

    /* ----- רגליים ----- */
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
    U.ellipse(ctx, 0, BODY_Y, bodyRX, BODY_RY, 0);
    fo(ctx, lit(ctx, c.body, -bodyRX, BODY_Y - BODY_RY, bodyRX * 0.7, BODY_Y + BODY_RY), 2.6);

    if (c.bellyStyle === 'crescent') {
      ctx.beginPath();
      ctx.moveTo(-1, BODY_Y - 7);
      ctx.quadraticCurveTo(11, BODY_Y - 3, 6, BODY_Y + 8);
      ctx.quadraticCurveTo(6, BODY_Y - 1, -1, BODY_Y - 7);
      ctx.closePath();
      fo(ctx, c.belly, 1.3, 'rgba(34,30,66,.35)');
    } else if (c.bellyStyle === 'oval') {
      ctx.beginPath();
      ctx.ellipse(3.6, BODY_Y + 1, 7.4, 9.4, 0.07, -1.55, 1.75);
      ctx.lineTo(1.5, BODY_Y + 9); ctx.closePath();
      fo(ctx, c.belly, 1.3, 'rgba(34,30,66,.35)');
    }

    /* פרוות חזה (שאדו / סילבר) */
    if (c.ruff) {
      const y0 = BODY_Y - 6;
      /* קווצות פרווה מעוגלות שמצטברות לצווארון */
      ctx.beginPath();
      ctx.moveTo(-9.5, y0 + 1);
      ctx.quadraticCurveTo(-9, y0 + 11, -5, y0 + 8);
      ctx.quadraticCurveTo(-3.5, y0 + 14, -0.5, y0 + 9);
      ctx.quadraticCurveTo(1.5, y0 + 15, 4.5, y0 + 8);
      ctx.quadraticCurveTo(7, y0 + 12, 9.5, y0 + 4);
      ctx.quadraticCurveTo(11, y0 - 2, 4, y0 - 5);
      ctx.quadraticCurveTo(-3, y0 - 7, -9.5, y0 + 1);
      ctx.closePath();
      fo(ctx, c.ruff, 2.0, 'rgba(34,30,66,.55)');
      ctx.save();
      ctx.globalAlpha = 0.26; ctx.fillStyle = '#96a0be';
      ctx.beginPath(); ctx.ellipse(0, y0 + 9.5, 8.4, 3.4, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    /* שמלה */
    if (c.dress) {
      ctx.beginPath();
      ctx.moveTo(-10.5, BODY_Y + 1);
      ctx.quadraticCurveTo(-17, BODY_Y + 14, -13, BODY_Y + 18);
      ctx.lineTo(13, BODY_Y + 18);
      ctx.quadraticCurveTo(17, BODY_Y + 13, 10.5, BODY_Y + 1);
      ctx.closePath();
      fo(ctx, c.dress, 1.9);
      ctx.beginPath();
      U.roundRect(ctx, -13.4, BODY_Y + 14, 26.8, 4.6, 2.2);
      fo(ctx, c.dressTrim || '#ffffff', 0);
      if (c.collar) {
        ctx.beginPath();
        ctx.moveTo(-6, BODY_Y - 6); ctx.lineTo(2, BODY_Y - 2); ctx.lineTo(-6, BODY_Y + 1);
        ctx.closePath(); fo(ctx, c.collar, 1.2);
        ctx.beginPath();
        ctx.moveTo(6, BODY_Y - 6); ctx.lineTo(-1, BODY_Y - 2); ctx.lineTo(6, BODY_Y + 1);
        ctx.closePath(); fo(ctx, c.collar, 1.2);
      }
    }

    /* ----- ראש ----- */
    ctx.save();
    ctx.translate(0, bob * 0.5);
    if (anim === 'skid') ctx.rotate(-0.12);
    if (anim === 'hurt') ctx.rotate(0.1);
    /* יד מורמת לעידוד — לפני הראש, כדי שלא תסתיר את הפנים */
    if (o.armUp) {
      const gyU = HEAD_Y - 25 - Math.abs(Math.sin(t * 4)) * 6;
      arm(ctx, c, 7, BODY_Y - 5, 14, gyU);
      glove(ctx, 14, gyU, 6.4, 0.6, c, c.mitts);
    }

    head(ctx, c, {
      blink: o.blink != null ? o.blink : (Math.sin(t * 1.1 + id.length * 2) > 0.972),
      smile: o.smile || (anim === 'run' ? 'big' : anim === 'hurt' ? 'sad' : 'normal'),
      brow: o.brow != null ? o.brow : !!c.brow,
      look: o.look
    });
    hairFront(ctx, c, t);
    gear(ctx, c, t);
    ctx.restore();

    /* ----- יד קדמית ----- */
    let armF = Math.sin(t * 2.1 + 1) * 0.1;
    if (anim === 'run') armF = -0.95;
    else if (anim === 'skid') armF = 0.9;
    else if (anim === 'hurt') armF = -2.4;
    if (o.fly === 'glide') armF = -0.35;
    if (o.fly === 'float') armF = -0.75;
    /* תנוחת מכה — היד מסתובבת קדימה לאורך התנועה */
    const swingK = o.atk ? U.clamp(o.atkK || 0, 0, 1) : 0;
    if (o.atk) armF = -2.5 + swingK * 3.3;
    if (o.armUp) {
      /* היד המורמת כבר צוירה מאחורי הראש */
    } else if (o.hammer && (id === 'amy' || id === 'thorn')) {
      ctx.save();
      const hamRot = o.atk ? (-2.5 + swingK * 3.3) : (-0.75 + Math.sin(t * 2.6) * 0.1);
      ctx.translate(13, BODY_Y + 1); ctx.rotate(hamRot);
      ctx.beginPath(); U.roundRect(ctx, -1.9, 0, 4, 28, 2);
      fo(ctx, id === 'thorn' ? '#6b4f2a' : '#d8a86a', 1.2);
      const headCol = id === 'thorn' ? '#4f7d33' : '#e0334f';
      const capCol = id === 'thorn' ? '#a8e05a' : '#ffd447';
      ctx.beginPath(); U.roundRect(ctx, -11, -16, 22, 17, 5);
      fo(ctx, headCol, 1.9);
      ctx.beginPath(); U.roundRect(ctx, -14.5, -15, 5.2, 15, 2.6);
      fo(ctx, capCol, 1.4);
      ctx.beginPath(); U.roundRect(ctx, 9.3, -15, 5.2, 15, 2.6);
      fo(ctx, capCol, 1.4);
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.fillRect(-11, -11, 22, 3.4);
      if (id === 'thorn') {
        /* עלים על הפטיש */
        for (let k = -1; k <= 1; k += 2) {
          ctx.beginPath();
          ctx.moveTo(k * 9, -2);
          ctx.quadraticCurveTo(k * 18, -8, k * 15, 3);
          ctx.quadraticCurveTo(k * 10, 5, k * 9, -2);
          ctx.closePath();
          fo(ctx, '#7fc94e', 1.2, 'rgba(20,50,15,.55)');
        }
      }
      ctx.restore();
      arm(ctx, c, 7, BODY_Y - 5, 11, BODY_Y + 2);
      glove(ctx, 11, BODY_Y + 2, 6.4, 0, c);
    } else {
      {
        const gx = 11 + Math.cos(armF) * 2, gy = BODY_Y + 2 + Math.sin(armF) * 4;
        arm(ctx, c, 7, BODY_Y - 5, gx, gy);
        glove(ctx, gx, gy, 6.4, armF * 0.5, c, c.mitts);
      }
    }

    /* ----- הילה פסיכית של סילבר ----- */
    if (o.fly === 'float') {
      ctx.save();
      ctx.globalAlpha = 0.30 + Math.sin(t * 9) * 0.10;
      const ag = ctx.createRadialGradient(0, BODY_Y - 4, 10, 0, BODY_Y - 4, 46);
      ag.addColorStop(0, 'rgba(120,240,255,0)');
      ag.addColorStop(0.7, 'rgba(120,240,255,.35)');
      ag.addColorStop(1, 'rgba(160,250,255,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.arc(0, BODY_Y - 4, 46, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    /* ----- צ'יז מרחף ליד קרים ----- */
    if (c.chao && o.chao !== false) chao(ctx, -26, BODY_Y - 12, t);

    ctx.restore();
  }

  /* ============ כדור סיבוב ============ */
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

  G.Art = G.Art || {};
  G.Art.char = drawChar;
  G.Art.spinBall = spinBall;
  G.Art.shoe = shoe;
  G.Art.glove = glove;
  G.Art.chao = chao;
  G.Art.fo = fo;
  G.Art.HEAD_Y = HEAD_Y;
})(window.G);
