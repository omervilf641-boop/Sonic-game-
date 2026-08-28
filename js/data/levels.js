/* ============================================================
   בניית שלבים — כלי בנייה + כל השלבים במשחק
   ============================================================ */
(function (G) {
  'use strict';

  /* ---------- כלי בנייה ---------- */
  class Builder {
    constructor(theme, name) {
      this.theme = theme;
      this.name = name;
      this.world = new G.World();
      this.rings = [];
      this.springs = [];
      this.badniks = [];
      this.spikes = [];
      this.boxes = [];
      this.boosts = [];
      this.checkpoints = [];
      this.loops = [];
      this.signs = [];
      this.capsules = [];
      this.gems = [];
      this.minibosses = [];
      this.deco = [];
      this.plates = [];    /* מלבנים לציור */
      this.backY = null;
      this.goalX = 0; this.goalY = 0;
      this.spawn = { x: 120, y: 460 };
      this.width = 4000;
      this.height = 1080;
      this.killY = 1200;
    }

    /* קרקע מוצקה עם דשא */
    ground(x, y, w, h) {
      this.world.box(x, y, w, h == null ? 400 : h);
      this.plates.push({ x, y, w, h: h == null ? 400 : h, top: true });
      if (this.backY == null) this.backY = y;
      return this;
    }
    /* פלטפורמה מוצקה מרחפת */
    plat(x, y, w, h) {
      h = h == null ? 34 : h;
      this.world.box(x, y, w, h);
      this.plates.push({ x, y, w, h, top: true, radius: 8 });
      return this;
    }
    /* פלטפורמה שאפשר לקפוץ דרכה מלמטה */
    jumpThrough(x, y, w) {
      this.world.box(x, y, w, 16, true);
      this.plates.push({ x, y, w, h: 30, top: true, radius: 9, oneWay: true });
      return this;
    }
    /* מדרון */
    slope(x, y0, y1, w, depth) {
      this.world.slope(x, y0, y1, w, depth);
      this.plates.push({ x, y0, y1, w, h: depth == null ? 400 : depth, slope: true });
      return this;
    }
    /* קיר */
    wall(x, y, w, h) {
      this.world.box(x, y, w, h);
      this.plates.push({ x, y, w, h, top: false, radius: 4 });
      return this;
    }
    ring(x, y) { this.rings.push({ x, y, got: false }); return this; }
    ringLine(x, y, n, dx, dy) {
      for (let i = 0; i < n; i++) this.ring(x + i * (dx == null ? 34 : dx), y + i * (dy || 0));
      return this;
    }
    ringArc(x, y, n, r, up) {
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (i / (n - 1));
        this.ring(x + (i - (n - 1) / 2) * 36, y - Math.sin(a) * (r || 60) * (up === false ? -1 : 1));
      }
      return this;
    }
    ringBlock(x, y, cols, rows) {
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) this.ring(x + i * 34, y - j * 34);
      return this;
    }
    spring(x, y, power, dir) { this.springs.push({ x, y, power: power || 780, dir: dir || 'up', t: 0 }); return this; }
    badnik(type, x, y, range) {
      this.badniks.push({ type, x, y, hx: x, range: range || 0, dead: false, dir: -1, t: Math.random() * 6 });
      return this;
    }
    spike(x, y, w) { this.spikes.push({ x, y, w: w || 60 }); return this; }
    itemBox(x, y, kind) { this.boxes.push({ x, y, kind: kind || 'ring', used: false }); return this; }
    boost(x, y, w, power) { this.boosts.push({ x, y, w: w || 70, power: power || 720 }); return this; }
    checkpoint(x, y) { this.checkpoints.push({ x, y, on: false }); return this; }
    loop(x, y, r) { this.loops.push({ x, y, r: r || 96 }); return this; }
    sign(x, y, text) { this.signs.push({ x, y, text }); return this; }
    capsule(x, y, who) { this.capsules.push({ x, y, who, open: 0, pressed: false }); return this; }
    gem(x, y) { this.gems.push({ x, y, got: false }); return this; }
    /* מיני־בוס — חוסם את הדרך עד שמנצחים אותו */
    miniboss(type, x, y, opt) {
      this.minibosses.push(G.MiniBoss.make(type, x, y, opt));
      return this;
    }
    mover(o) { const m = this.world.mover(o); this.deco.push({ kind: 'mover', m }); return this; }
    goal(x, y) { this.goalX = x; this.goalY = y; return this; }
    size(w, h) {
      this.width = w; this.height = h || 1080;
      this.world.bounds.x0 = 0; this.world.bounds.x1 = w;
      return this;
    }
    start(x, y) { this.spawn = { x, y }; return this; }
  }

  G.Builder = Builder;

  /* ============================================================
     פרק 2 — פלטפורמר קלאסי
     ============================================================ */
  function zone1() {
    const L = new Builder('greenhill', 'גבעות ירוקות');
    L.size(5600).start(140, 500);
    const G0 = 520;

    /* פתיחה */
    L.ground(-60, G0, 900);
    L.sign(230, G0, 'רוצו ימינה!');
    L.ringLine(340, G0 - 60, 5);
    L.badnik('motobug', 640, G0, 120);
    L.itemBox(760, G0, 'ring');

    /* עלייה */
    L.slope(840, G0, G0 - 90, 220);
    L.ground(1060, G0 - 90, 260);
    L.ringArc(1160, G0 - 150, 5, 54);
    L.slope(1320, G0 - 90, G0, 190);

    /* לולאה ראשונה */
    L.ground(1510, G0, 620);
    L.boost(1560, G0, 80, 700);
    L.loop(1760, G0 - 96, 96);
    L.ringLine(1660, G0 - 46, 3);
    L.badnik('crab', 2020, G0, 90);

    /* בור עם פלטפורמות */
    L.ground(2130, G0, 60);
    L.jumpThrough(2220, G0 - 70, 240);
    L.ringLine(2270, G0 - 120, 4);
    L.jumpThrough(2520, G0 - 140, 240);
    L.ringLine(2570, G0 - 190, 4);
    L.badnik('buzzer', 2620, G0 - 250, 120);
    L.ground(2810, G0, 520);

    /* קפיץ אל גבוה */
    L.checkpoint(2880, G0);
    L.spring(3000, G0, 1180);
    L.plat(2930, G0 - 250, 200, 26);
    L.ringBlock(2970, G0 - 290, 4, 2);
    L.itemBox(3230, G0, 'speed');
    L.badnik('motobug', 3120, G0, 100);

    /* קוצים ומדרון יורד */
    L.spike(3400, G0, 70);
    L.ringArc(3400, G0 - 110, 5, 46);
    L.ground(3330, G0, 260);
    L.slope(3590, G0, G0 + 60, 200);
    L.ground(3790, G0 + 60, 300);
    L.boost(3830, G0 + 60, 90, 780);
    L.loop(4010, G0 + 60 - 92, 92);
    L.ringLine(3900, G0 + 10, 4);

    /* פלטפורמות נעות */
    L.ground(4090, G0 + 60, 60);
    L.mover({ x: 4200, y: G0 - 20, w: 120, h: 24, ax: 0, ay: 110, period: 2.6 });
    L.mover({ x: 4420, y: G0 - 80, w: 120, h: 24, ax: 0, ay: 130, period: 3.1, phase: 0.4 });
    L.mover({ x: 4640, y: G0 - 30, w: 120, h: 24, ax: 90, ay: 0, period: 3.4 });
    L.ringLine(4230, G0 - 110, 3);
    L.ringLine(4460, G0 - 170, 3);
    L.badnik('buzzer', 4520, G0 - 250, 150);

    /* סיום */
    L.ground(4840, G0, 900);
    L.badnik('crab', 4980, G0, 80);
    L.miniboss('motoking', 5100, G0, { groundY: G0, gx0: 4880, gx1: 5340 });
    L.ringArc(5150, G0 - 100, 7, 60);
    L.itemBox(5280, G0, 'ring');
    L.goal(5430, G0);
    return L;
  }

  function zone2() {
    const L = new Builder('factory', 'מפעל אגמן');
    L.size(5800).start(140, 480);
    const G0 = 520;

    L.ground(-60, G0, 700);
    L.sign(220, G0, 'זהירות — מלכודות!');
    L.ringLine(330, G0 - 60, 4);
    L.badnik('motobug', 540, G0, 110);

    /* מסוע */
    L.ground(700, G0, 480);
    L.boost(760, G0, 110, 700);
    L.spike(980, G0, 80);
    L.ringArc(980, G0 - 120, 5, 46);

    /* רמפה עולה — אפשר לטוס עליה עם ההאצה במקום ליפול לבור */
    L.slope(1180, G0, G0 - 200, 440);
    L.ground(1620, G0 - 200, 460);
    L.ringLine(1280, G0 - 120, 3);
    L.ringLine(1440, G0 - 190, 3);
    L.ringLine(1630, G0 - 260, 3);
    L.badnik('buzzer', 1500, G0 - 330, 140);
    L.itemBox(1900, G0 - 200, 'ring');
    L.checkpoint(2010, G0 - 200);

    /* צניחה עם קפיצים */
    L.ground(2080, G0 + 90, 340);
    L.spring(2130, G0 + 90, 900);
    L.ringBlock(2180, G0 - 40, 3, 3);
    L.spike(2300, G0 + 90, 70);

    /* פלטפורמות נעות מעל לבה */
    L.mover({ x: 2500, y: G0, w: 120, h: 24, ax: 130, ay: 0, period: 3.0 });
    L.mover({ x: 2760, y: G0 - 60, w: 120, h: 24, ax: 0, ay: 120, period: 2.4 });
    L.mover({ x: 3000, y: G0 - 20, w: 120, h: 24, ax: 120, ay: 60, period: 3.6, phase: 0.5 });
    L.ringLine(2540, G0 - 70, 3);
    L.ringLine(2800, G0 - 150, 3);
    L.badnik('buzzer', 2900, G0 - 220, 160);

    L.ground(3260, G0, 480);
    L.badnik('crab', 3380, G0, 100);
    L.loop(3600, G0 - 94, 94);
    L.boost(3400, G0, 90, 740);
    L.checkpoint(3700, G0);

    /* מסדרון קוצים */
    L.ground(3800, G0, 700);
    L.spike(3900, G0, 60);
    L.spike(4080, G0, 60);
    L.spike(4260, G0, 60);
    L.jumpThrough(3960, G0 - 110, 110);
    L.jumpThrough(4140, G0 - 110, 110);
    L.jumpThrough(4320, G0 - 110, 110);
    L.ringLine(3980, G0 - 160, 2);
    L.ringLine(4160, G0 - 160, 2);
    L.ringLine(4340, G0 - 160, 2);
    L.badnik('motobug', 4420, G0, 60);

    /* סיום */
    L.ground(4560, G0, 1100);
    L.spring(4700, G0, 1150, 'up');
    L.plat(4780, G0 - 240, 220, 26);
    L.ringBlock(4830, G0 - 280, 4, 2);
    L.badnik('crab', 5050, G0, 90);
    L.miniboss('crusher', 5220, G0 - 210, { groundY: G0, gx0: 5030, gx1: 5450 });
    L.itemBox(4880, G0, 'ring');
    L.ringArc(5510, G0 - 100, 7, 60);
    L.goal(5620, G0);
    return L;
  }

  /* ============================================================
     פרק 3 — מרוץ נגד הרובוטים (בלי סכנות אמיתיות)
     ============================================================ */
  function race1() {
    const L = new Builder('skyzone', 'מרוץ העננים');
    L.size(7000).start(120, 480);
    const G0 = 520;
    L.medals = { gold: 24, silver: 32, bronze: 45 };
    L.rival = { time: 32, name: 'רובוט הרוח' };

    L.ground(-60, G0, 1000);
    L.sign(200, G0, 'רוצו! עצרו את השעון!');
    L.boost(420, G0, 100, 760);
    L.ringLine(560, G0 - 60, 8);
    L.slope(940, G0, G0 - 80, 240);
    L.ground(1180, G0 - 80, 200);
    L.boost(1220, G0 - 80, 110, 820);
    L.slope(1380, G0 - 80, G0 + 40, 260);
    L.ground(1640, G0 + 40, 460);
    L.loop(1870, G0 + 40 - 100, 100);
    L.ringLine(1700, G0 - 10, 5);
    L.boost(2000, G0 + 40, 110, 840);

    L.slope(2100, G0 + 40, G0 - 60, 300);
    L.ground(2400, G0 - 60, 520);
    L.ringArc(2560, G0 - 150, 7, 66);
    L.spring(2760, G0 - 60, 1160);
    L.plat(2830, G0 - 320, 260, 26);
    L.ringLine(2880, G0 - 370, 6);
    L.ground(2920, G0 - 60, 220);

    L.slope(3140, G0 - 60, G0 + 80, 320);
    L.ground(3460, G0 + 80, 700);
    L.boost(3500, G0 + 80, 120, 880);
    L.loop(3760, G0 + 80 - 104, 104);
    L.ringLine(3560, G0 + 30, 6);
    L.slope(4160, G0 + 80, G0 - 40, 340);
    L.ground(4500, G0 - 40, 620);
    L.ringBlock(4600, G0 - 90, 6, 2);
    L.boost(4900, G0 - 40, 110, 820);
    L.slope(5120, G0 - 40, G0 + 60, 260);
    L.ground(5380, G0 + 60, 700);
    L.loop(5620, G0 + 60 - 98, 98);
    L.ringLine(5430, G0 + 10, 5);
    L.slope(6080, G0 + 60, G0, 220);
    L.ground(6300, G0, 800);
    L.boost(6350, G0, 120, 880);
    L.ringArc(6560, G0 - 100, 9, 70);
    L.goal(6820, G0);
    return L;
  }

  function race2() {
    const L = new Builder('greenhill', 'מרוץ הגבעות');
    L.size(7600).start(120, 480);
    const G0 = 520;
    L.medals = { gold: 28, silver: 38, bronze: 52 };
    L.rival = { time: 38, name: 'רובוט הברק' };

    L.ground(-60, G0, 800);
    L.sign(200, G0, 'המסלול המהיר בעולם!');
    L.boost(380, G0, 100, 780);
    L.ringLine(520, G0 - 60, 6);
    L.loop(900, G0 - 96, 96);
    L.ground(740, G0, 620);
    L.slope(1360, G0, G0 - 110, 300);
    L.ground(1660, G0 - 110, 300);
    L.boost(1700, G0 - 110, 110, 840);
    L.ringArc(1800, G0 - 200, 7, 60);
    L.slope(1960, G0 - 110, G0 + 70, 380);
    L.ground(2340, G0 + 70, 620);
    L.loop(2580, G0 + 70 - 102, 102);
    L.ringLine(2400, G0 + 20, 5);
    L.boost(2860, G0 + 70, 110, 860);
    L.slope(2960, G0 + 70, G0 - 40, 320);
    L.ground(3280, G0 - 40, 400);
    L.spring(3400, G0 - 40, 1160);
    L.plat(3460, G0 - 300, 300, 26);
    L.ringLine(3520, G0 - 350, 7);
    L.ground(3680, G0 - 40, 300);
    L.slope(3980, G0 - 40, G0 + 90, 340);
    L.ground(4320, G0 + 90, 760);
    L.boost(4360, G0 + 90, 120, 900);
    L.loop(4620, G0 + 90 - 106, 106);
    L.ringBlock(4800, G0 + 40, 5, 2);
    L.slope(5080, G0 + 90, G0 - 30, 360);
    L.ground(5440, G0 - 30, 700);
    L.boost(5480, G0 - 30, 120, 860);
    L.ringArc(5700, G0 - 120, 9, 72);
    L.loop(5960, G0 - 30 - 96, 96);
    L.slope(6140, G0 - 30, G0, 200);
    L.ground(6340, G0, 1000);
    L.boost(6400, G0, 130, 900);
    L.ringLine(6620, G0 - 60, 10);
    L.goal(7120, G0);
    return L;
  }

  /* ============================================================
     פרק 4 — עולמות ההצלה (בלי סכנות, בלי שעון)
     ============================================================ */
  function forestZone() {
    const L = new Builder('forest', 'יער הלחש');
    L.size(3200, 1100).start(160, 500);
    const G0 = 540;
    L.rescue = ['tails', 'knuckles'];

    L.ground(-60, G0, 3400);
    L.sign(240, G0, 'מצאו 2 חברים!');
    /* טיפוס שמאלי */
    L.jumpThrough(420, G0 - 120, 150);
    L.jumpThrough(650, G0 - 230, 150);
    L.jumpThrough(430, G0 - 340, 150);
    L.plat(680, G0 - 450, 220, 26);
    L.ringLine(460, G0 - 170, 3);
    L.ringLine(690, G0 - 280, 3);
    L.ringLine(470, G0 - 390, 3);
    L.capsule(780, G0 - 450, 'tails');
    L.gem(500, G0 - 500);

    /* אמצע */
    L.spring(1180, G0, 1240);
    L.plat(1080, G0 - 300, 260, 26);
    L.ringArc(1210, G0 - 350, 5, 50);
    L.jumpThrough(1420, G0 - 120, 150);
    L.jumpThrough(1660, G0 - 240, 150);

    L.miniboss('spider', 1770, G0 - 190, { groundY: G0, gx0: 1560, gx1: 1980 });

    /* טיפוס ימני */
    L.plat(1900, G0 - 130, 200, 26);
    L.plat(2180, G0 - 260, 200, 26);
    L.plat(2460, G0 - 390, 240, 26);
    L.ringLine(1940, G0 - 180, 3);
    L.ringLine(2220, G0 - 310, 3);
    L.capsule(2560, G0 - 390, 'knuckles');
    L.gem(2900, G0 - 120);
    L.mover({ x: 2700, y: G0 - 190, w: 120, h: 24, ax: 0, ay: 110, period: 3 });
    L.ringLine(700, G0 - 60, 5);
    L.ringLine(1500, G0 - 60, 5);
    L.ringLine(2300, G0 - 60, 5);
    return L;
  }

  function iceZone() {
    const L = new Builder('ice', 'פסגת הקרח');
    L.size(3200, 1100).start(160, 500);
    const G0 = 540;
    L.rescue = ['amy', 'cream'];

    L.ground(-60, G0, 3400);
    L.sign(240, G0, 'זהירות, חלקלק!');
    L.slope(500, G0, G0 - 120, 260);
    L.ground(760, G0 - 120, 220);
    L.spring(860, G0 - 120, 1200);
    L.plat(700, G0 - 400, 260, 26);
    L.ringArc(830, G0 - 450, 5, 46);
    L.capsule(800, G0 - 400, 'amy');
    L.slope(980, G0 - 120, G0, 240);

    L.jumpThrough(1400, G0 - 130, 160);
    L.jumpThrough(1660, G0 - 250, 160);
    L.jumpThrough(1400, G0 - 370, 160);
    L.plat(1650, G0 - 480, 240, 26);
    L.ringLine(1440, G0 - 180, 3);
    L.ringLine(1700, G0 - 300, 3);
    L.ringLine(1440, G0 - 420, 3);
    L.gem(1760, G0 - 520);

    L.miniboss('snowball', 1900, G0, { groundY: G0, gx0: 1720, gx1: 2120 });
    L.mover({ x: 2280, y: G0 - 130, w: 130, h: 24, ax: 140, ay: 0, period: 3.4 });
    L.plat(2500, G0 - 300, 240, 26);
    L.spring(2420, G0, 1240);
    L.capsule(2600, G0 - 300, 'cream');
    L.gem(2980, G0 - 100);
    L.ringLine(600, G0 - 60, 4);
    L.ringLine(1900, G0 - 60, 5);
    L.ringLine(2750, G0 - 60, 5);
    return L;
  }

  function lavaZone() {
    const L = new Builder('lava', 'הר האש');
    L.size(3200, 1100).start(160, 500);
    const G0 = 540;
    L.rescue = ['silver', 'shadow'];

    L.ground(-60, G0, 3400);
    L.sign(240, G0, 'החום לא מפריע לסוניק!');
    L.plat(430, G0 - 120, 190, 26);
    L.plat(700, G0 - 250, 190, 26);
    L.plat(430, G0 - 380, 190, 26);
    L.ringLine(470, G0 - 170, 3);
    L.ringLine(740, G0 - 300, 3);
    L.capsule(500, G0 - 380, 'silver');
    L.gem(820, G0 - 410);

    L.spring(1150, G0, 1150);
    L.mover({ x: 1300, y: G0 - 230, w: 130, h: 24, ax: 0, ay: 130, period: 2.8 });
    L.mover({ x: 1600, y: G0 - 310, w: 130, h: 24, ax: 120, ay: 0, period: 3.2, phase: 0.3 });
    L.plat(1900, G0 - 390, 220, 26);
    L.ringArc(2010, G0 - 440, 5, 50);

    L.miniboss('magma', 2140, G0, { groundY: G0, gx0: 1880, gx1: 2400 });

    L.jumpThrough(2480, G0 - 130, 160);
    L.jumpThrough(2700, G0 - 260, 160);
    L.plat(2900, G0 - 390, 240, 26);
    L.capsule(3000, G0 - 390, 'shadow');
    L.gem(3020, G0 - 120);
    L.ringLine(900, G0 - 60, 4);
    L.ringLine(1750, G0 - 60, 4);
    L.ringLine(2400, G0 - 60, 4);
    return L;
  }

  /* ============================================================
     קרב הבוס
     ============================================================ */
  function bossArena() {
    const L = new Builder('space', 'תחנת החלל');
    L.size(1500, 700).start(740, 470);
    const G0 = 520;
    L.ground(0, G0, 1500);
    L.plat(180, G0 - 140, 170, 24);
    L.plat(1150, G0 - 140, 170, 24);
    L.plat(650, G0 - 250, 200, 24);
    return L;
  }


  /* ============================================================
     המשך המשחק — שברי־המרחב
     ============================================================ */

  /* ניו־יוק סיטי — פלטפורמר עירוני מתפתל */
  function newYoke() {
    const L = new Builder('newyoke', 'ניו־יוק סיטי');
    L.size(5400).start(140, 500);
    const G0 = 520;
    L.shard = true;

    L.ground(-60, G0, 760);
    L.sign(230, G0, 'מצאו את הרסיס!');
    L.ringLine(340, G0 - 60, 5);
    L.badnik('motobug', 600, G0, 110);

    /* גגות עולים */
    L.plat(820, G0 - 110, 220, 30);
    L.plat(1120, G0 - 210, 220, 30);
    L.plat(1420, G0 - 310, 240, 30);
    L.ringLine(860, G0 - 160, 4);
    L.ringLine(1160, G0 - 260, 4);
    L.ringLine(1470, G0 - 360, 4);
    L.badnik('buzzer', 1280, G0 - 400, 150);
    L.itemBox(1520, G0 - 310, 'ring');

    /* צניחה עם קפיצים */
    L.ground(1720, G0, 520);
    L.spring(1800, G0, 1180);
    L.plat(1740, G0 - 290, 240, 30);
    L.ringBlock(1790, G0 - 330, 4, 2);
    L.checkpoint(2100, G0);
    L.badnik('crab', 1980, G0, 90);

    /* מסדרון ניאון עם קוצים */
    L.ground(2320, G0, 760);
    L.boost(2380, G0, 110, 780);
    L.spike(2600, G0, 70);
    L.jumpThrough(2540, G0 - 130, 200);
    L.spike(2860, G0, 70);
    L.jumpThrough(2800, G0 - 130, 200);
    L.ringLine(2570, G0 - 180, 3);
    L.ringLine(2830, G0 - 180, 3);

    /* פלטפורמות נעות מעל הרחוב */
    L.mover({ x: 3160, y: G0 - 90, w: 130, h: 26, ax: 0, ay: 120, period: 2.7 });
    L.mover({ x: 3420, y: G0 - 160, w: 130, h: 26, ax: 130, ay: 0, period: 3.2, phase: 0.4 });
    L.mover({ x: 3720, y: G0 - 100, w: 130, h: 26, ax: 0, ay: 130, period: 2.4 });
    L.ringLine(3200, G0 - 150, 3);
    L.ringLine(3470, G0 - 220, 3);
    L.badnik('buzzer', 3560, G0 - 280, 160);

    L.ground(3960, G0, 1400);
    L.checkpoint(4060, G0);
    L.loop(4280, G0 - 98, 98);
    L.boost(4100, G0, 100, 760);
    L.miniboss('drone', 4650, G0 - 200, { groundY: G0, gx0: 4400, gx1: 4900 });
    L.ringArc(4780, G0 - 190, 7, 62);
    L.itemBox(4920, G0, 'ring');
    L.goal(5180, G0);
    return L;
  }

  /* אין־מקום — מרוץ ספינות בשמי הים */
  function noPlace() {
    const L = new Builder('noplace', 'מרוץ הפיראטים');
    L.size(7000).start(120, 480);
    const G0 = 520;
    L.shard = true;
    L.medals = { gold: 26, silver: 34, bronze: 48 };
    L.rival = { time: 34, name: 'קפטן דרד' };

    L.ground(-60, G0, 900);
    L.sign(200, G0, 'מנצח לוקח את הרסיס!');
    L.boost(400, G0, 100, 780);
    L.ringLine(560, G0 - 60, 8);
    L.slope(840, G0, G0 - 90, 260);
    L.ground(1100, G0 - 90, 260);
    L.boost(1140, G0 - 90, 110, 840);
    L.slope(1360, G0 - 90, G0 + 50, 280);
    L.ground(1640, G0 + 50, 500);
    L.loop(1880, G0 + 50 - 100, 100);
    L.ringLine(1700, G0, 5);
    L.boost(2040, G0 + 50, 110, 860);

    L.slope(2140, G0 + 50, G0 - 70, 300);
    L.ground(2440, G0 - 70, 480);
    L.ringArc(2600, G0 - 160, 7, 66);
    L.spring(2800, G0 - 70, 1160);
    L.plat(2860, G0 - 330, 260, 30);
    L.ringLine(2910, G0 - 380, 6);
    L.ground(2920, G0 - 70, 220);

    L.slope(3140, G0 - 70, G0 + 70, 320);
    L.ground(3460, G0 + 70, 720);
    L.boost(3500, G0 + 70, 120, 880);
    L.loop(3760, G0 + 70 - 104, 104);
    L.ringLine(3560, G0 + 20, 6);
    L.slope(4180, G0 + 70, G0 - 50, 340);
    L.ground(4520, G0 - 50, 640);
    L.ringBlock(4620, G0 - 100, 6, 2);
    L.boost(4920, G0 - 50, 110, 840);
    L.slope(5160, G0 - 50, G0 + 60, 260);
    L.ground(5420, G0 + 60, 720);
    L.loop(5660, G0 + 60 - 98, 98);
    L.ringLine(5470, G0 + 10, 5);
    L.slope(6140, G0 + 60, G0, 220);
    L.ground(6360, G0, 800);
    L.boost(6410, G0, 120, 880);
    L.ringArc(6620, G0 - 100, 9, 70);
    L.goal(6860, G0);
    return L;
  }

  /* מבוך הג'ונגל — חיפוש פתוח */
  function boscageZone() {
    const L = new Builder('boscage', 'מבוך הג׳ונגל');
    L.size(3300, 1100).start(160, 500);
    const G0 = 540;
    L.shard = true;
    L.rescue = ['thorn'];

    L.ground(-60, G0, 3500);
    L.sign(240, G0, 'מצאו את ת׳ורן!');

    L.jumpThrough(420, G0 - 120, 170);
    L.jumpThrough(680, G0 - 240, 170);
    L.plat(430, G0 - 360, 200, 30);
    L.ringLine(460, G0 - 170, 3);
    L.ringLine(720, G0 - 290, 3);
    L.gem(500, G0 - 410);

    L.spring(1080, G0, 1240);
    L.plat(1000, G0 - 300, 260, 30);
    L.ringArc(1130, G0 - 350, 5, 50);
    L.jumpThrough(1340, G0 - 170, 170);
    L.jumpThrough(1600, G0 - 290, 170);

    L.mover({ x: 1880, y: G0 - 130, w: 140, h: 26, ax: 0, ay: 120, period: 3 });
    L.miniboss('flytrap', 2100, G0, { groundY: G0, gx0: 1950, gx1: 2340 });
    L.plat(2160, G0 - 260, 220, 30);
    L.plat(2480, G0 - 390, 240, 30);
    L.ringLine(2200, G0 - 310, 3);
    L.capsule(2580, G0 - 390, 'thorn');
    L.gem(2960, G0 - 130);
    L.ringLine(760, G0 - 60, 5);
    L.ringLine(1560, G0 - 60, 5);
    L.ringLine(2400, G0 - 60, 5);
    return L;
  }

  /* זירת מועצת הכאוס */
  function councilArena() {
    const L = new Builder('newyoke', 'מועצת הכאוס');
    L.size(1500, 700).start(740, 470);
    const G0 = 520;
    L.ground(0, G0, 1500);
    L.plat(180, G0 - 140, 170, 26);
    L.plat(1150, G0 - 140, 170, 26);
    L.plat(650, G0 - 250, 200, 26);
    return L;
  }

  G.LEVELS = {
    zone1, zone2, race1, race2, forestZone, iceZone, lavaZone, bossArena,
    newYoke, noPlace, boscageZone, councilArena
  };

  /* ============================================================
     פרק 1 — תבניות מקטעים למרדף האינסופי
     ============================================================ */
  G.RUN_CHUNKS = [
    /* מקטע פשוט */
    { w: 620, build(C, x, g) { C.ringLine(x + 160, g - 60, 4); } },
    /* מכשול בודד */
    { w: 620, build(C, x, g) { C.spike(x + 300, g, 60); C.ringArc(x + 300, g - 110, 5, 44); } },
    /* בור */
    { w: 700, minLevel: 1, build(C, x, g) { C.gap(x + 240, 170); C.ringLine(x + 260, g - 110, 4); } },
    /* מדרגה */
    { w: 700, build(C, x, g) { C.step(x + 260, g - 90, 260); C.ringLine(x + 300, g - 150, 4); } },
    /* רובוט */
    { w: 640, minLevel: 1, build(C, x, g) { C.badnik('motobug', x + 320, g); C.ringLine(x + 150, g - 60, 3); } },
    /* קפיץ */
    { w: 720, build(C, x, g) { C.spring(x + 250, g, 1020); C.ringArc(x + 380, g - 230, 5, 60); } },
    /* צרעה */
    { w: 680, minLevel: 2, build(C, x, g) { C.badnik('buzzer', x + 320, g - 150); C.ringLine(x + 140, g - 60, 4); } },
    /* בור כפול */
    { w: 900, minLevel: 2, build(C, x, g) {
        C.gap(x + 200, 150); C.step(x + 400, g - 100, 150); C.gap(x + 600, 150);
        C.ringLine(x + 420, g - 160, 3);
      } },
    /* לוח האצה */
    { w: 760, minLevel: 1, build(C, x, g) { C.boost(x + 200, g, 100, 820); C.ringLine(x + 380, g - 60, 6); } },
    /* קוצים + מדרגה */
    { w: 820, minLevel: 3, build(C, x, g) {
        C.spike(x + 240, g, 70); C.step(x + 420, g - 110, 200); C.spike(x + 700, g, 70);
        C.ringLine(x + 450, g - 170, 4);
      } },
    /* שני רובוטים */
    { w: 860, minLevel: 3, build(C, x, g) {
        C.badnik('motobug', x + 260, g); C.badnik('motobug', x + 560, g);
        C.ringArc(x + 410, g - 100, 5, 50);
      } },
    /* מסלול טבעות באוויר */
    { w: 900, minLevel: 2, build(C, x, g) {
        C.step(x + 200, g - 120, 180); C.step(x + 460, g - 220, 180); C.step(x + 720, g - 120, 180);
        C.ringLine(x + 230, g - 170, 3); C.ringLine(x + 490, g - 270, 3); C.ringLine(x + 750, g - 170, 3);
      } },
    /* מדרגות יורדות */
    { w: 820, minLevel: 1, build(C, x, g) {
        C.step(x + 180, g - 150, 170); C.step(x + 420, g - 90, 170);
        C.ringLine(x + 210, g - 200, 3); C.ringLine(x + 450, g - 140, 3);
      } },
    /* מסדרון טבעות גבוה */
    { w: 900, minLevel: 2, build(C, x, g) {
        C.spring(x + 180, g, 1020);
        C.ringBlock(x + 340, g - 210, 5, 3);
        C.step(x + 560, g - 130, 200);
      } },
    /* שני בורות עם קפיץ באמצע */
    { w: 940, minLevel: 3, build(C, x, g) {
        C.gap(x + 180, 160); C.spring(x + 430, g, 900); C.gap(x + 640, 170);
        C.ringArc(x + 460, g - 200, 5, 60);
      } },
    /* מסלול צרעות */
    { w: 880, minLevel: 3, build(C, x, g) {
        C.badnik('buzzer', x + 260, g - 130); C.badnik('buzzer', x + 600, g - 200);
        C.ringLine(x + 150, g - 60, 4); C.ringLine(x + 440, g - 60, 4);
      } },
    /* רמפה + האצה */
    { w: 900, minLevel: 2, build(C, x, g) {
        C.boost(x + 160, g, 110, 880);
        C.step(x + 380, g - 120, 240);
        C.ringLine(x + 410, g - 175, 6);
        C.spike(x + 720, g, 70);
      } },
    /* מגדל טבעות */
    { w: 760, minLevel: 1, build(C, x, g) {
        C.ringBlock(x + 260, g - 60, 3, 4);
        C.badnik('motobug', x + 560, g);
      } },
    /* מסלול זיגזג */
    { w: 980, minLevel: 4, build(C, x, g) {
        C.step(x + 160, g - 110, 150); C.gap(x + 360, 150);
        C.step(x + 540, g - 190, 150); C.gap(x + 740, 150);
        C.ringLine(x + 190, g - 160, 3); C.ringLine(x + 570, g - 240, 3);
      } },
    /* שדה מכשולים */
    { w: 940, minLevel: 4, build(C, x, g) {
        C.spike(x + 200, g, 70); C.badnik('motobug', x + 430, g);
        C.spike(x + 660, g, 70); C.badnik('buzzer', x + 560, g - 160);
        C.ringArc(x + 320, g - 110, 5, 50); C.ringArc(x + 550, g - 110, 5, 50);
      } }
  ];
})(window.G);
