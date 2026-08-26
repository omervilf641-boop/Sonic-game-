/* ============================================================
   לוח צבעים — דמויות ועולמות
   ============================================================ */
(function (G) {
  'use strict';

  /* ---------- דמויות ---------- */
  G.CHARS = {
    sonic: {
      name: 'סוניק',
      kind: 'hedgehog',
      body: '#2f7fe0', bodyDark: '#1a4f9e', bodyLight: '#63a9f5',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e33c3c', shoeDark: '#a51f1f',
      eye: '#2ecc71',
      quills: 3, quillLen: 1.0,
      accent: null
    },
    tails: {
      name: 'טיילס',
      kind: 'fox',
      body: '#f2a230', bodyDark: '#c67810', bodyLight: '#ffc76a',
      skin: '#ffeccb', skinDark: '#e2c79f',
      shoe: '#e33c3c', shoeDark: '#a51f1f',
      eye: '#4aa3ea',
      quills: 3, quillLen: 0.55,
      tails: 2
    },
    knuckles: {
      name: 'נאקלס',
      kind: 'echidna',
      body: '#e0433f', bodyDark: '#9d201d', bodyLight: '#ff7a72',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#2e8b45', shoeDark: '#17572a',
      eye: '#8a5cd6',
      quills: 2, quillLen: 0.8,
      chest: '#fff3d6'
    },
    amy: {
      name: 'איימי',
      kind: 'hedgehog',
      body: '#f272b6', bodyDark: '#c23c85', bodyLight: '#ffa8d6',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e33c3c', shoeDark: '#a51f1f',
      eye: '#3aa6e0',
      quills: 4, quillLen: 0.5,
      dress: '#e0334f', band: '#e0334f'
    },
    cream: {
      name: 'קרים',
      kind: 'rabbit',
      body: '#f7e2b8', bodyDark: '#d3b98a', bodyLight: '#fff5dd',
      skin: '#fff3dd', skinDark: '#e0cba6',
      shoe: '#f2a230', shoeDark: '#c67810',
      eye: '#a0522d',
      quills: 0, quillLen: 0,
      dress: '#ff9f43', ears: true
    },
    silver: {
      name: 'סילבר',
      kind: 'hedgehog',
      body: '#dfe6ef', bodyDark: '#9fb0c4', bodyLight: '#ffffff',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#3fc7d8', shoeDark: '#1c8493',
      eye: '#f0c419',
      quills: 5, quillLen: 0.6, quillUp: true
    },
    shadow: {
      name: 'שאדו',
      kind: 'hedgehog',
      body: '#2b2b36', bodyDark: '#15151d', bodyLight: '#4b4b5c',
      skin: '#f6c98f', skinDark: '#d9a566',
      shoe: '#e33c3c', shoeDark: '#8f1a1a',
      eye: '#e0433f',
      quills: 3, quillLen: 0.85, quillUp: true,
      stripes: '#e0433f'
    }
  };

  G.FRIENDS = ['tails', 'knuckles', 'amy', 'cream', 'silver', 'shadow'];

  /* ---------- ערכות עולם ---------- */
  G.THEMES = {
    greenhill: {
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
      grass: true,
      name: 'יער הלחש',
      sky: ['#1d5c46', '#3d9b6b', '#9fe0a8'],
      sun: '#e8ffb0',
      farHill: '#17654a', farHill2: '#0f4d38',
      midHill: '#1f7d55', midHill2: '#166043',
      groundTop: '#43b878', groundTop2: '#2b8a58',
      dirt: '#7a5a34', dirt2: '#5c4326', dirtLine: '#42301b',
      tree: '#14523b', trunk: '#6b4423',
      cloud: 'rgba(200,255,220,.35)',
      water: '#2f8f9b',
      accent: '#8ef0a8'
    },
    ice: {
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
      name: 'הר האש',
      sky: ['#3a0d18', '#8c2415', '#e8631f'],
      sun: '#ffd08a',
      farHill: '#4a1c18', farHill2: '#33110f',
      midHill: '#63241c', midHill2: '#471813',
      groundTop: '#7a3324', groundTop2: '#5a2318',
      dirt: '#4a201a', dirt2: '#331410', dirtLine: '#210b09',
      tree: '#6b2a1d', trunk: '#4a201a',
      cloud: 'rgba(255,140,60,.25)',
      water: '#ff6a1f',
      accent: '#ff9a3d'
    },
    space: {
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
    }
  };
})(window.G);
