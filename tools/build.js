#!/usr/bin/env node
/* ============================================================
   בונה גרסאות קובץ־יחיד מתוך index.html
     dist/sonic-adventure.html — מסמך שלם שרץ גם בלי אינטרנט
     dist/artifact.html        — תוכן בלבד, לפרסום כ-Artifact
   הרצה:  node tools/build.js
   ============================================================ */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

/* --- אוספים את הקבצים לפי הסדר שבו הם מופיעים ב-index.html --- */
const cssFiles = [...html.matchAll(/<link[^>]+href="((?:css|js)\/[^"]+)"[^>]*>/g)].map(m => m[1]);
const jsFiles = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const css = cssFiles.map(f => `/* ===== ${f} ===== */\n` + read(f)).join('\n\n');
const js = jsFiles.map(f => `/* ===== ${f} ===== */\n` + read(f)).join('\n\n');

/* גוף העמוד: כל מה שבין <body> ל-</body>, בלי תגי ה-script */
let body = html.split('<body>')[1].split('</body>')[0];
body = body.replace(/<script src="[^"]+"><\/script>\s*/g, '').trim();

const FONT_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;700;900&display=swap" rel="stylesheet">';

const TITLE = 'סוניק: הרפתקת העולמות';

/* ---------- 1. מסמך עצמאי מלא ---------- */
const standalone = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#0b1030">
<meta name="description" content="משחק הרפתקה בסגנון סוניק הקיפוד לגילאי 5-8">
<title>${TITLE}</title>
${FONT_LINK}
<style>
${css}
</style>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>
`;

/* ---------- 2. גרסת Artifact (תוכן בלבד) ---------- */
const artifact = `<title>${TITLE}</title>
${FONT_LINK}
<style>
/* העמוד עוטף את התוכן ב-body משלו — מוודאים שהוא במסך מלא */
html, body { height: 100%; margin: 0; background: #070a1f; }
${css}
</style>
${body}
<script>
${js}
</script>
`;

fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'dist', 'sonic-adventure.html'), standalone);
fs.writeFileSync(path.join(ROOT, 'dist', 'artifact.html'), artifact);

const kb = b => (Buffer.byteLength(b, 'utf8') / 1024).toFixed(0) + ' KB';
console.log(`css: ${cssFiles.length} files, js: ${jsFiles.length} files`);
console.log(`dist/sonic-adventure.html  ${kb(standalone)}`);
console.log(`dist/artifact.html         ${kb(artifact)}`);
