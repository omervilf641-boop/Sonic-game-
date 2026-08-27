/* ============================================================
   ציור דמויות — הכל וקטורי, נוצר בקוד.
   לכל דמות צללית משלה: קוצים, אוזניים, זנבות, נעליים וסימני גוף.
   נקודת המוצא (0,0) היא מרכז כפות הרגליים. גובה בסיס ≈ 66 יחידות.
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const OUT = 'rgba(20,17,42,.9)';

  const HEAD_Y = -49, HEAD_R = 16.5;
  const BODY_Y = -29, BODY_RY = 11;
  const HIP_Y = -19, FOOT_Y = -6;

  /* מילוי עם הצללה עדינה — נותן לדמות נפח במקום מראה שטוח */
  function lit(ctx, col, x0, y0, x1, y1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, U.shade(col, 0.30));
    g.addColorStop(0.50, col);
    g.addColorStop(1, U.shade(col, -0.26));
    return g;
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
    const qg = ctx.createLinearGradient(bx, by, tx, ty);
    qg.addColorStop(0, U.shade(fill, -0.20));
    qg.addColorStop(0.45, fill);
    qg.addColorStop(1, U.shade(fill, 0.28));
    fo(ctx, qg, 1.9);
    if (stripe) {
      ctx.save();
      path(); ctx.clip();
      ctx.beginPath();
      ctx.moveTo(bx + nx * w, by + ny * w);
      ctx.quadraticCurveTo(mx + nx * w * 0.86, my + ny * w * 0.86, tx, ty);
      ctx.quadraticCurveTo(mx + nx * w * 0.16, my + ny * w * 0.16, bx + nx * w * 0.2, by + ny * w * 0.2);
      ctx.closePath();
      fo(ctx, stripe, 0);
      ctx.restore();
    }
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
          ctx.translate(-6, cy - 3 + i * 12);
          ctx.rotate(0.30 + i * 0.66);
          ctx.beginPath();
          ctx.moveTo(6, -11);
          ctx.quadraticCurveTo(-14, -13, -31, -4);
          ctx.quadraticCurveTo(-38, 2, -30, 8);
          ctx.quadraticCurveTo(-12, 15, 6, 11);
          ctx.closePath();
          fo(ctx, c.body, 2.1);
          ctx.beginPath(); ctx.ellipse(-29, 2, 6, 6.4, 0, 0, 6.2832);
          fo(ctx, c.bodyDark, 0);
          ctx.restore();
        }
        break;
      }

      case 'lopEars': {                    /* קרים — אוזניים ארוכות שנופלות */
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          ctx.save();
          ctx.translate(-1 + s * 8, cy - 12);
          ctx.rotate(s * 0.30);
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
  function twinTails(ctx, c, t, speed) {
    const sw = Math.sin(t * (5 + Math.min(speed, 400) * 0.02));
    for (let i = 0; i < 2; i++) {
      const a = -1.05 + i * 0.80 + sw * 0.16 * (i ? 1 : -1);
      ctx.save();
      ctx.translate(-8, BODY_Y - 2);
      ctx.rotate(a);
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(0, -6);
        ctx.quadraticCurveTo(-14, -14, -27, -8);
        ctx.quadraticCurveTo(-35, -2, -28, 6);
        ctx.quadraticCurveTo(-14, 14, 0, 7);
        ctx.closePath();
      };
      path(); fo(ctx, c.body, 1.9);
      ctx.save(); path(); ctx.clip();
      ctx.fillStyle = '#fff6e4';
      ctx.beginPath(); ctx.ellipse(-28, -1, 11, 11, 0, 0, 6.2832); ctx.fill();
      ctx.restore();
      ctx.restore();
    }
  }

  /* ============ אוזניים ============ */
  function ears(ctx, c) {
    if (c.quills === 'lopEars') return;
    const big = !!c.twinTails;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1;
      ctx.save(); ctx.translate(-1 + s * 9.5, HEAD_Y - 14.5);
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
    fo(ctx, lit(ctx, c.body, -HEAD_R, HEAD_Y - HEAD_R, HEAD_R * 0.7, HEAD_Y + HEAD_R), 2.1);
    /* אור שפה בקצה העליון */
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0, 0, 6.2832); ctx.clip();
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 4.0; ctx.strokeStyle = U.shade(c.body, 0.62);
    ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R - 1.6, HEAD_R * 0.96 - 1.6, 0, 3.5, 5.6);
    ctx.stroke();
    ctx.restore();

    /* חוטם */
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, HEAD_Y, HEAD_R, HEAD_R * 0.96, 0, 0, 6.2832); ctx.clip();
    ctx.globalAlpha = 0.16; ctx.fillStyle = '#0a0820';
    ctx.beginPath(); ctx.ellipse(9.5, HEAD_Y + 8, 15, 12, -0.05, 0, 6.2832); ctx.fill();
    ctx.restore();
    U.ellipse(ctx, 9.5, HEAD_Y + 5, 12.6, 10.2, -0.05);
    fo(ctx, lit(ctx, c.skin, 0, HEAD_Y - 5, 20, HEAD_Y + 15), 1.9);
    ctx.save(); ctx.globalAlpha = 0.32;
    U.ellipse(ctx, 7, HEAD_Y + 1.5, 6.2, 3.4, -0.34); fo(ctx, '#ffffff', 0);
    ctx.restore();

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
      /* ריסים */
      if (c.lashes) {
        ctx.lineWidth = 2.2; ctx.strokeStyle = '#2a2036'; ctx.lineCap = 'round';
        for (let i = 0; i < 2; i++) {
          ctx.beginPath();
          ctx.moveTo(ex[i] - 6.6, ey - 6.6); ctx.lineTo(ex[i] - 9.4, ey - 9.4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ex[i] - 4.4, ey - 8.6); ctx.lineTo(ex[i] - 5.8, ey - 12.2);
          ctx.stroke();
        }
      }
    }

    if (o.brow) {
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.moveTo(ex[i] - 6.5, ey - 9.5); ctx.lineTo(ex[i] + 5, ey - 6);
        ctx.lineWidth = 2.7; ctx.strokeStyle = c.bodyDark; ctx.lineCap = 'round'; ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* ============ רגל ============ */
  function leg(ctx, c, hipX, footX, footY, rot, alpha) {
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(hipX, HIP_Y - 1);
    ctx.quadraticCurveTo((hipX + footX) / 2, (HIP_Y + footY) / 2 + 1, footX * 0.92, footY - 2.5);
    ctx.lineWidth = 7; ctx.strokeStyle = c.dress ? c.bodyLight : c.skin;
    ctx.lineCap = 'round'; ctx.stroke();
    shoe(ctx, footX, footY, 6.4, rot || 0, c);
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
    const bodyRX = c.bodyW || 10.5;

    ctx.save();
    ctx.translate(x, y);
    if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); shadow(ctx, 18, o.shadowA); ctx.restore(); }
    ctx.scale(s * facing, s);
    if (o.squash) {
      const q = U.clamp(o.squash, -0.55, 0.55);
      ctx.scale(1 + q * 0.34, 1 - q * 0.34);
    }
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
    if (c.twinTails) twinTails(ctx, c, t, speed);
    hairBack(ctx, c);

    /* ----- יד אחורית ----- */
    let armB = Math.sin(t * 2.1) * 0.1;
    if (anim === 'run') armB = -1.15;
    else if (anim === 'skid') armB = -0.5;
    else if (anim === 'hurt') armB = -2.0;
    glove(ctx, -12 + Math.cos(armB) * -2, BODY_Y + 2 + Math.sin(armB) * 4, 5.2, armB, c, c.mitts);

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
    fo(ctx, lit(ctx, c.body, -bodyRX, BODY_Y - BODY_RY, bodyRX * 0.7, BODY_Y + BODY_RY), 2.1);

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
      const y0 = BODY_Y - 7;
      ctx.beginPath();
      ctx.moveTo(-8, y0);
      ctx.lineTo(-5.5, y0 + 9);
      ctx.lineTo(-2.5, y0 + 2);
      ctx.lineTo(0.5, y0 + 11);
      ctx.lineTo(3.5, y0 + 3);
      ctx.lineTo(6.5, y0 + 9);
      ctx.lineTo(9, y0 - 1);
      ctx.quadraticCurveTo(1, y0 - 6, -8, y0);
      ctx.closePath();
      fo(ctx, c.ruff, 1.5, 'rgba(34,30,66,.45)');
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
    head(ctx, c, {
      blink: o.blink != null ? o.blink : (Math.sin(t * 1.1 + id.length * 2) > 0.972),
      smile: o.smile || (anim === 'run' ? 'big' : anim === 'hurt' ? 'sad' : 'normal'),
      brow: o.brow != null ? o.brow : !!c.brow,
      look: o.look
    });
    hairFront(ctx, c, t);
    ctx.restore();

    /* ----- יד קדמית ----- */
    let armF = Math.sin(t * 2.1 + 1) * 0.1;
    if (anim === 'run') armF = -0.95;
    else if (anim === 'skid') armF = 0.9;
    else if (anim === 'hurt') armF = -2.4;
    if (o.armUp) {
      glove(ctx, 9, HEAD_Y - 6 - Math.abs(Math.sin(t * 4)) * 5, 5.7, 0.6, c, c.mitts);
    } else if (o.hammer && id === 'amy') {
      ctx.save();
      ctx.translate(13, BODY_Y + 1); ctx.rotate(-0.75 + Math.sin(t * 2.6) * 0.1);
      ctx.beginPath(); U.roundRect(ctx, -1.9, 0, 4, 28, 2);
      fo(ctx, '#d8a86a', 1.2);
      ctx.beginPath(); U.roundRect(ctx, -11, -16, 22, 17, 5);
      fo(ctx, '#e0334f', 1.9);
      ctx.beginPath(); U.roundRect(ctx, -14.5, -15, 5.2, 15, 2.6);
      fo(ctx, '#ffd447', 1.4);
      ctx.beginPath(); U.roundRect(ctx, 9.3, -15, 5.2, 15, 2.6);
      fo(ctx, '#ffd447', 1.4);
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.fillRect(-11, -11, 22, 3.4);
      ctx.restore();
      glove(ctx, 11, BODY_Y + 2, 5.7, 0, c);
    } else {
      glove(ctx, 10.5 + Math.cos(armF) * 2, BODY_Y + 2 + Math.sin(armF) * 4, 5.7, armF * 0.5, c, c.mitts);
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
