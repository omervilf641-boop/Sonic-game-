/* ============================================================
   שמירת התקדמות (localStorage) — עמיד לכשלים
   ============================================================ */
(function (G) {
  'use strict';
  const KEY = 'sonic_world_adventure_v1';

  const DEFAULTS = {
    progress: 0,            /* כמה שלבים בסיפור הושלמו */
    seenIntro: false,
    bestRun: 0,             /* מרחק שיא בפרק 1 */
    bestTimes: {},          /* מסלול -> זמן */
    medals: {},             /* מסלול -> 'bronze'|'silver'|'gold' */
    rescued: [],            /* שמות חברים ששוחררו */
    totalRings: 0,
    finished: false
  };

  const S = G.Save = {
    data: null,

    load() {
      let d = null;
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) d = JSON.parse(raw);
      } catch (e) { d = null; }
      this.data = Object.assign({}, DEFAULTS, d || {});
      this.data.bestTimes = Object.assign({}, this.data.bestTimes);
      this.data.medals = Object.assign({}, this.data.medals);
      this.data.rescued = Array.isArray(this.data.rescued) ? this.data.rescued.slice() : [];
      return this.data;
    },

    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) {}
    },

    reset() {
      this.data = JSON.parse(JSON.stringify(DEFAULTS));
      this.save();
    },

    /* מסמן ששלב מסוים בסיפור הושלם */
    complete(stepIndex) {
      if (stepIndex + 1 > this.data.progress) {
        this.data.progress = stepIndex + 1;
        this.save();
      }
    },

    addRings(n) {
      this.data.totalRings += n;
      this.save();
    },

    setBestTime(track, time) {
      const b = this.data.bestTimes[track];
      if (b == null || time < b) { this.data.bestTimes[track] = time; this.save(); return true; }
      return false;
    },

    setMedal(track, medal) {
      const rank = { bronze: 1, silver: 2, gold: 3 };
      const cur = this.data.medals[track];
      if (!cur || rank[medal] > rank[cur]) { this.data.medals[track] = medal; this.save(); return true; }
      return false;
    },

    rescue(name) {
      if (!this.data.rescued.includes(name)) { this.data.rescued.push(name); this.save(); }
    },

    isRescued(name) { return this.data.rescued.includes(name); }
  };
})(window.G);
