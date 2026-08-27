/* ============================================================
   ציור אויבים — ד"ר אגמן, רכב הריחוף והרובוטים
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;
  const A = G.Art;
  const fo = A.fo;
  function shadow(ctx, w, a) {
    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${a == null ? 0.24 : a})`;
    ctx.beginPath(); ctx.ellipse(0, 1, w, w * 0.26, 0, 0, 6.2832); ctx.fill();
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
    ctx.beginPath(); U.roundRect(ctx, -6, -5, 12, 24, 6); fo(ctx, o.coatDark || '#c22f26', 1.9);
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
    const coatA = o.coat || '#ef4a3c', coatB = o.coatDark || '#b8261f';
    ctx.beginPath();
    ctx.ellipse(0, -40, 27, 29, 0, 0, 6.2832);
    const bg = ctx.createLinearGradient(-20, -66, 20, -14);
    bg.addColorStop(0, coatA); bg.addColorStop(1, coatB);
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
    ctx.beginPath(); U.roundRect(ctx, -6, -5, 12, 24, 6); fo(ctx, o.coat || '#ef4a3c', 1.9);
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
    fo(ctx, o.stache || '#c8571f', 2.1);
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
    drawEggman(ctx, 0, 0, { t, facing: 1, angry: o.angry, scale: 1, coat: o.coat, coatDark: o.coatDark, stache: o.stache });
    ctx.restore();

    /* קערת הרחפן */
    ctx.beginPath();
    ctx.moveTo(-42, -4);
    ctx.quadraticCurveTo(-46, 26, 0, 29);
    ctx.quadraticCurveTo(46, 26, 42, -4);
    ctx.closePath();
    const gg = ctx.createLinearGradient(0, -6, 0, 29);
    gg.addColorStop(0, o.podA || '#ffe066'); gg.addColorStop(0.6, o.podB || '#f0b400'); gg.addColorStop(1, o.podC || '#b57c05');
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
    A.char(ctx, id, 0, 4, {
      t, scale: 0.56, facing: 1, anim: 'idle', smile: 'sad', shadow: false, chao: false,
      look: Math.sin(t * 1.4) * 0.5
    });
    ctx.restore();
  }

  /* מועצת הכאוס — שלושה אגמנים משברי־מרחב שונים */
  const COUNCIL = {
    boss:  { coat: '#ef4a3c', coatDark: '#b8261f', stache: '#c8571f', scale: 1.00, name: 'ד"ר אגמן' },
    tall:  { coat: '#7a4ad8', coatDark: '#4e2b9c', stache: '#b9a6e8', scale: 0.86, thin: true, name: 'ד"ר דיפ' },
    small: { coat: '#f0a022', coatDark: '#b96f08', stache: '#8a5a2b', scale: 0.72, name: 'ד"ר באבל' }
  };
  A.COUNCIL = COUNCIL;

  A.councilPod = function (ctx, which, x, y, o) {
    o = o || {};
    const c = COUNCIL[which] || COUNCIL.boss;
    ctx.save();
    ctx.translate(x, y);
    if (c.thin) ctx.scale(0.82, 1.14);
    drawEggmobile(ctx, 0, 0, Object.assign({}, o, {
      scale: (o.scale == null ? 1 : o.scale) * c.scale,
      coat: c.coat, coatDark: c.coatDark, stache: c.stache
    }));
    ctx.restore();
  };

  A.eggman = drawEggman;
  A.eggmobile = drawEggmobile;
  A.badnik = drawBadnik;
  A.trapped = drawTrapped;
})(window.G);
