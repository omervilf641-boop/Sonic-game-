/* ============================================================
   סוניק: הרפתקת העולמות — נקודת הכניסה
   ============================================================ */
(function (G) {
  'use strict';

  /* סדר הסיפור. כל שלב נשמר בהתקדמות. */
  G.STEPS = [
    { kind: 'cutscene', id: 'intro' },                              /* 0  */
    { kind: 'run', title: 'פרק 1 — המרדף' },                        /* 1  */
    { kind: 'cutscene', id: 'afterRun' },                           /* 2  */
    { kind: 'platform', level: 'zone1', title: 'פרק 2' },           /* 3  */
    { kind: 'platform', level: 'zone2', title: 'פרק 2' },           /* 4  */
    { kind: 'cutscene', id: 'afterZone' },                          /* 5  */
    { kind: 'race', level: 'race1' },                               /* 6  */
    { kind: 'race', level: 'race2' },                               /* 7  */
    { kind: 'cutscene', id: 'afterRace' },                          /* 8  */
    { kind: 'rescue', level: 'forestZone' },                        /* 9  */
    { kind: 'rescue', level: 'iceZone' },                           /* 10 */
    { kind: 'rescue', level: 'lavaZone' },                          /* 11 */
    { kind: 'cutscene', id: 'beforeBoss' },                         /* 12 */
    { kind: 'boss' },                                               /* 13 */
    { kind: 'cutscene', id: 'ending' },                             /* 14 */
    { kind: 'ending' },                                             /* 15 */

    /* ===== הרפתקה 2 — רסיסי הפריזמה ===== */
    { kind: 'cutscene', id: 'prismIntro' },                          /* 16 */
    { kind: 'cutscene', id: 'theVoid' },                             /* 17 */
    { kind: 'platform', level: 'newYoke', title: 'שבר־מרחב 1' },     /* 18 */
    { kind: 'cutscene', id: 'meetNine' },                            /* 19 */
    { kind: 'race', level: 'noPlace' },                              /* 20 */
    { kind: 'cutscene', id: 'meetDread' },                           /* 21 */
    { kind: 'rescue', level: 'boscageZone' },                        /* 22 */
    { kind: 'cutscene', id: 'meetThorn' },                           /* 23 */
    { kind: 'cutscene', id: 'councilAssemble' },                     /* 24 */
    { kind: 'boss', variant: 'council' },                            /* 25 */
    { kind: 'cutscene', id: 'restore' },                             /* 26 */
    { kind: 'ending', final: true }                                  /* 27 */
  ];

  /* פרסים שנפתחים בסיום שלב */
  G.STEP_REWARDS = {
    18: { char: 'nine', shard: true },
    20: { char: 'dread', shard: true },
    22: { char: 'thorn', shard: true }
  };

  const SCENE_OF = {
    cutscene: 'cutscene', run: 'run', platform: 'platform',
    race: 'race', rescue: 'rescue', boss: 'boss', ending: 'ending'
  };

  G.startStep = function (i) {
    if (i < 0) i = 0;
    if (i >= G.STEPS.length) { G.Engine.go('title'); return; }
    const s = G.STEPS[i];
    G.Engine.go(SCENE_OF[s.kind], Object.assign({ step: i }, s));
  };

  G.nextStep = function (i) {
    G.Save.complete(i);
    const r = G.STEP_REWARDS[i];
    if (r) {
      if (r.char) G.Save.unlockChar(r.char);
      if (r.shard) G.Save.addShard();
    }
    G.startStep(i + 1);
  };

  function boot() {
    G.Engine.init();
    G.Engine_addTitle();
    G.Engine_addCutscene();
    G.Engine_addChapters();
    G.Engine_addCharSelect();
    G.Engine_addRun();
    G.Engine_addPlatform();
    G.Engine_addTimeAttack();
    G.Engine_addRescue();
    G.Engine_addBoss();
    G.Engine_addVersus();
    G.Engine_addEnding();
    G.Engine.go('title', {}, { instant: true });

    const bootEl = document.getElementById('boot');
    if (bootEl) {
      bootEl.classList.add('gone');
      setTimeout(() => bootEl.remove(), 600);
    }
  }

  function ready() {
    if (document.fonts && document.fonts.ready) {
      /* לא מחכים לנצח לפונט — מתחילים גם בלעדיו */
      let started = false;
      const go = () => { if (!started) { started = true; boot(); } };
      document.fonts.ready.then(go);
      setTimeout(go, 1500);
    } else {
      boot();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
})(window.G);
