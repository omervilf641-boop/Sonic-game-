/* ============================================================
   לוח צבעים — דמויות ועולמות
   ============================================================ */
(function (G) {
  'use strict';

  /* ---------- דמויות ----------
     כל דמות מוגדרת לפי הצללית הייחודית שלה, לא רק לפי צבע.
     quills:  back | none | fanUp | fanFwd | bob | dreads | lopEars
     shoes:   sneaker | knux | boot | skate | silverBoot | cream       */
  G.CHARS = {
    sonic: {
      name: 'סוניק',
      arm: 'skin',
      attack: 'homing', attackName: 'נעילת מטרה',
      ability: 'spinDash', abilityName: 'ספין־דאש', abilityHint: 'החזיקו ▼ ולחצו קפיצה, ואז שחררו',
      body: '#2f7fe0', bodyDark: '#1a4f9e', bodyLight: '#63a9f5',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e33c3c', shoeDark: '#a51f1f', shoes: 'sneaker',
      eye: '#2ecc71',
      quills: 'back', quillN: 3, quillLen: 47,
      belly: '#f6c98f', bellyStyle: 'oval',
      sockCuff: true
    },
    tails: {
      name: 'טיילס',
      attack: 'tailspin', attackName: 'סחרור זנבות',
      ability: 'hover', abilityName: 'ריחוף', abilityHint: 'החזיקו קפיצה בזמן נפילה',
      body: '#f2a230', bodyDark: '#c67810', bodyLight: '#ffc76a',
      skin: '#fff3e0', skinDark: '#e6d3b8',
      shoe: '#e33c3c', shoeDark: '#a51f1f', shoes: 'sneaker',
      eye: '#4aa3ea',
      quills: 'none', bangs: 3,
      belly: '#fff3e0', bellyStyle: 'oval',
      twinTails: true, sockCuff: true,
      headScale: 1.04
    },
    knuckles: {
      name: 'נאקלס',
      attack: 'punch', attackName: 'אגרוף',
      ability: 'glide', abilityName: 'דאייה', abilityHint: 'החזיקו קפיצה באוויר וטוסו קדימה',
      body: '#e0433f', bodyDark: '#9d201d', bodyLight: '#ff7a72',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e0433f', shoeDark: '#9d201d', shoes: 'knux',
      eye: '#8a5cd6',
      quills: 'dreads',
      belly: '#fff3d6', bellyStyle: 'crescent',
      mitts: true, brow: true,
      bodyW: 12.6, headScale: 1.06
    },
    amy: {
      name: 'איימי',
      arm: 'skin',
      attack: 'hammer', attackName: 'פטיש',
      ability: 'doubleJump', abilityName: 'קפיצה כפולה', abilityHint: 'לחצו קפיצה שוב באוויר',
      body: '#f272b6', bodyDark: '#c23c85', bodyLight: '#ffa8d6',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e0334f', shoeDark: '#a01f36', shoes: 'boot',
      eye: '#2ecc71',
      quills: 'bob',
      dress: '#e0334f', dressTrim: '#ffffff',
      cuffs: '#ffd447', lashes: true
    },
    cream: {
      name: 'קרים',
      attack: 'chao', attackName: 'צ׳יז',
      ability: 'slowFall', abilityName: 'נחיתה רכה', abilityHint: 'החזיקו קפיצה ותרדו לאט מאוד',
      body: '#f7e2b8', bodyDark: '#d3b98a', bodyLight: '#fff5dd',
      skin: '#fff6e6', skinDark: '#e0cba6',
      shoe: '#f2a230', shoeDark: '#c67810', shoes: 'cream',
      eye: '#8a5a2b',
      quills: 'lopEars',
      dress: '#ff9f43', dressTrim: '#ffffff',
      collar: '#ff7043', chao: true, lashes: true,
      scale: 0.94
    },
    silver: {
      name: 'סילבר',
      attack: 'psychic', attackName: 'טלקינזיס',
      ability: 'float', abilityName: 'עצירה באוויר', abilityHint: 'לחצו קפיצה באוויר כדי לעצור באוויר',
      body: '#e7edf4', bodyDark: '#a9b8c8', bodyLight: '#ffffff',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#1f3a6b', shoeDark: '#12244a', shoes: 'silverBoot',
      eye: '#f0c419',
      quills: 'fanFwd', quillN: 5, quillLen: 35,
      ruff: '#ffffff', cuffs: '#ffd447', cuffAccent: '#3fe0e8',
      brow: true
    },
    shadow: {
      name: 'שאדו',
      attack: 'spear', attackName: 'חנית כאוס',
      ability: 'airDash', abilityName: 'זינוק אוויר', abilityHint: 'לחצו קפיצה באוויר לזינוק קדימה',
      body: '#33333f', bodyDark: '#1a1a22', bodyLight: '#55556a',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e33c3c', shoeDark: '#8f1a1a', shoes: 'skate',
      eye: '#e0433f',
      quills: 'fanUp', quillN: 5, quillLen: 41, stripe: '#e0433f',
      ruff: '#ffffff', cuffs: '#ffd447',
      brow: true
    },

    /* ===== גרסאות משאטרספייס (המשך המשחק) ===== */
    nine: {
      name: 'ניין',
      arm: 'body',
      attack: 'bolt', attackName: 'תותח זנב',
      ability: 'rocket', abilityName: 'מנוע זנב', abilityHint: 'לחצו קפיצה באוויר לזינוק גבוה',
      body: '#3f4a63', bodyDark: '#232b3c', bodyLight: '#66748f',
      skin: '#e8eef6', skinDark: '#c3cddb',
      shoe: '#e8933a', shoeDark: '#a95f14', shoes: 'sneaker',
      eye: '#f5c542',
      quills: 'none', bangs: 3,
      belly: '#e8eef6', bellyStyle: 'oval',
      twinTails: true, mechTails: true, goggles: true, sockCuff: true,
      cuffs: '#e8933a',
      headScale: 1.04
    },
    dread: {
      name: 'דרד',
      arm: 'body',
      attack: 'hookwhip', attackName: 'שוט הוו',
      ability: 'grapple', abilityName: 'וו־אחיזה', abilityHint: 'לחצו קפיצה באוויר, ואפשר פעמיים',
      body: '#c9382f', bodyDark: '#8a1c17', bodyLight: '#f06a5e',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#4a3520', shoeDark: '#2b1d10', shoes: 'knux',
      eye: '#8a5cd6',
      quills: 'dreads',
      belly: '#fff3d6', bellyStyle: 'crescent',
      mitts: true, brow: true, pirate: true,
      bodyW: 13.4, headScale: 1.05
    },
    thorn: {
      name: 'ת׳ורן',
      arm: 'skin',
      attack: 'vinewhip', attackName: 'שוט גפן',
      ability: 'vine', abilityName: 'זינוק גפן', abilityHint: 'לחצו קפיצה שוב באוויר וזנקו קדימה',
      body: '#e05a92', bodyDark: '#a82f66', bodyLight: '#ff96c2',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#4f7d33', shoeDark: '#2f4d1c', shoes: 'boot',
      eye: '#2ecc71',
      quills: 'bob',
      dress: '#4f7d33', dressTrim: '#a8e05a',
      cuffs: '#a8e05a', lashes: true, leafCrown: true
    },
  };

  G.FRIENDS = ['tails', 'knuckles', 'amy', 'cream', 'silver', 'shadow'];

  /* ---------- ערכות עולם ---------- */
  G.THEMES = {
    greenhill: {
      light: '#ffe9a8', lightA: 0.07, fg: 'grass',
      grass: true,
      name: 'גבעות ירוקות',
      sky: ['#4fc3f7', '#8fe3ff', '#d6f6ff'],
      sun: '#fff6c0',
      farHill: '#2f9b6e', farHill2: '#26805a',
      midHill: '#3fb87f', midHill2: '#2f9b6e',
      groundTop: '#4fd18b', groundTop2: '#2f9b6e',
      dirt: '#c98a3c', dirt2: '#a06424', dirtLine: '#8a5218',
      tree: '#1f7d55', trunk: '#8a5a2b',
      cloud: 'rgba(255,255,255,.92)',
      water: '#3aa7dd',
      accent: '#ffd447'
    },
    factory: {
      light: '#ff7a3d', lightA: 0.11, fg: 'pipe',
      name: 'מפעל אגמן',
      sky: ['#2a1f4d', '#54306b', '#8b3f6a'],
      sun: '#ff9a6a',
      farHill: '#241a3d', farHill2: '#1a1330',
      midHill: '#3a2a55', midHill2: '#2a1e40',
      groundTop: '#6b6f8a', groundTop2: '#4a4d63',
      dirt: '#3c3f52', dirt2: '#2b2d3c', dirtLine: '#1d1f2b',
      tree: '#4a3a66', trunk: '#4a4d63',
      cloud: 'rgba(255,180,140,.28)',
      water: '#c8532f',
      accent: '#ff7a3d'
    },
    skyzone: {
      light: '#cfe9ff', lightA: 0.06, fg: 'cloud',
      grass: true,
      name: 'איי השמיים',
      sky: ['#1a4fa0', '#5aa9e6', '#bfe8ff'],
      sun: '#fffbe0',
      farHill: '#7fb6e8', farHill2: '#6aa2d8',
      midHill: '#9fd0f2', midHill2: '#7fb6e8',
      groundTop: '#b6e5ff', groundTop2: '#8ccbf0',
      dirt: '#d7ac6e', dirt2: '#b3894f', dirtLine: '#8f6a37',
      tree: '#3fa878', trunk: '#8a5a2b',
      cloud: 'rgba(255,255,255,.95)',
      water: '#4fb0e8',
      accent: '#ffd447'
    },
    forest: {
      light: '#8ef0a8', lightA: 0.11, fg: 'leaf',
      grass: true,
      name: 'יער הלחש',
      sky: ['#1d5c46', '#3d9b6b', '#9fe0a8'],
      sun: '#e8ffb0',
      farHill: '#17654a', farHill2: '#0f4d38',
      midHill: '#1f7d55', midHill2: '#166043',
      groundTop: '#4fc984', groundTop2: '#319961',
      dirt: '#856239', dirt2: '#63482a', dirtLine: '#46331d',
      tree: '#14523b', trunk: '#6b4423',
      cloud: 'rgba(200,255,220,.35)',
      water: '#2f8f9b',
      accent: '#8ef0a8'
    },
    ice: {
      light: '#a8dcff', lightA: 0.11, fg: 'ice',
      snowTop: true,
      name: 'פסגת הקרח',
      sky: ['#173a72', '#4b86c9', '#cfe9ff'],
      sun: '#ffffff',
      farHill: '#8fb8dd', farHill2: '#7aa4cc',
      midHill: '#b6d8f2', midHill2: '#94bfe0',
      groundTop: '#eaf7ff', groundTop2: '#bcdff5',
      dirt: '#7fa9cc', dirt2: '#5f88ab', dirtLine: '#46688a',
      tree: '#1f7d70', trunk: '#5a6b7a',
      cloud: 'rgba(255,255,255,.9)',
      water: '#63c8e8',
      accent: '#a8ecff'
    },
    lava: {
      light: '#ff8a2e', lightA: 0.11, fg: 'ember',
      name: 'הר האש',
      sky: ['#3a0d18', '#8c2415', '#e8631f'],
      sun: '#ffd08a',
      farHill: '#4a1c18', farHill2: '#33110f',
      midHill: '#63241c', midHill2: '#471813',
      groundTop: '#a8543a', groundTop2: '#7d3623',
      dirt: '#5e2a1e', dirt2: '#3f1913', dirtLine: '#2a0d0a',
      tree: '#6b2a1d', trunk: '#4a201a',
      cloud: 'rgba(255,140,60,.25)',
      water: '#ff6a1f',
      accent: '#ff9a3d'
    },
    space: {
      light: '#8aa8ff', lightA: 0.13, fg: 'panel',
      name: 'תחנת החלל',
      sky: ['#05061a', '#12153f', '#2a2166'],
      sun: '#ffe9a8',
      farHill: '#1a1a44', farHill2: '#121233',
      midHill: '#252a5c', midHill2: '#1c1c4a',
      groundTop: '#8a8fc4', groundTop2: '#5f6394',
      dirt: '#3a3d63', dirt2: '#282a47', dirtLine: '#1b1c30',
      tree: '#3a3d63', trunk: '#4a4d70',
      cloud: 'rgba(150,170,255,.18)',
      water: '#5f6394',
      accent: '#9ad8ff',
      stars: true
    },

    /* ===== עולמות ההמשך ===== */
    newyoke: {
      light: '#ff4fd8', lightA: 0.14, fg: 'panel',
      name: 'ניו־יוק סיטי',
      sky: ['#0a0620', '#2a0f4a', '#57197a'],
      sun: '#ff6ad5',
      farHill: '#1b1136', farHill2: '#120b26',
      midHill: '#2a1a4e', midHill2: '#1c1136',
      groundTop: '#5de0ff', groundTop2: '#2a8fb8',
      dirt: '#2b2140', dirt2: '#1a1329', dirtLine: '#0e0a1a',
      tree: '#3a2a66', trunk: '#3c3358',
      cloud: 'rgba(255,90,220,.16)',
      water: '#5de0ff',
      accent: '#ff4fd8',
      neon: true
    },
    noplace: {
      light: '#ffd48a', lightA: 0.10, fg: 'cloud',
      name: 'אין־מקום',
      sky: ['#1d4a8a', '#4f9bd4', '#ffc98a'],
      sun: '#fff0c0',
      farHill: '#2f6fa8', farHill2: '#23557f',
      midHill: '#3f88bd', midHill2: '#2f6fa8',
      groundTop: '#8a6b3f', groundTop2: '#6a5030',
      dirt: '#7a5a34', dirt2: '#5a4124', dirtLine: '#3d2b17',
      tree: '#2f7d55', trunk: '#5a4124',
      cloud: 'rgba(255,255,255,.92)',
      water: '#2f8fd4',
      accent: '#ffd447',
      sails: true
    },
    boscage: {
      light: '#a8ff8a', lightA: 0.13, fg: 'leaf',
      name: 'מבוך הג׳ונגל',
      sky: ['#0d3a24', '#1f6e40', '#63c17a'],
      sun: '#d8ffa8',
      farHill: '#0f5232', farHill2: '#0a3a24',
      midHill: '#166b40', midHill2: '#0f5232',
      groundTop: '#3fbf6a', groundTop2: '#2a8f4c',
      dirt: '#6b4f2a', dirt2: '#4d391e', dirtLine: '#332614',
      tree: '#0e4a2e', trunk: '#5a4124',
      cloud: 'rgba(190,255,200,.28)',
      water: '#2f9b7a',
      accent: '#a8ff8a',
      vines: true
    },
  };
})(window.G);
