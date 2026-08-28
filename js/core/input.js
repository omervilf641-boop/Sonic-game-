/* ============================================================
   קלט — מקלדת, מגע, ג'ויסטיק
   ============================================================ */
(function (G) {
  'use strict';

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    Space: 'jump', KeyZ: 'jump', Enter: 'confirm', NumpadEnter: 'confirm',
    KeyX: 'attack', KeyF: 'attack', ShiftLeft: 'attack',
    Escape: 'pause', KeyP: 'pause', KeyM: 'mute', KeyC: 'charsel', KeyR: 'read'
  };

  const Input = G.Input = {
    state: {},         /* לחוץ עכשיו */
    prev: {},          /* לחוץ בפריים הקודם */
    anyPressed: false,
    usedTouch: false,
    usedKeys: false,
    _queued: {},
    raw: {},           /* מצב גולמי לפי e.code — בשביל מצב שני שחקנים */
    rawQ: {},          /* נלחץ בפריים הזה, לפי e.code */

    init(stageEl) {
      const keys = ['left', 'right', 'up', 'down', 'jump', 'attack', 'confirm', 'pause', 'mute', 'charsel', 'read'];
      keys.forEach(k => { this.state[k] = false; this.prev[k] = false; this._queued[k] = false; });

      addEventListener('keydown', (e) => {
        if (!e.repeat) this.rawQ[e.code] = true;
        this.raw[e.code] = true;
        this.usedKeys = true;
        const k = KEYMAP[e.code];
        if (k) {
          if (!e.repeat) this._queued[k] = true;
          this.state[k] = true;
          if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)) e.preventDefault();
        }
        G.Audio && G.Audio.unlock();
      }, { passive: false });

      addEventListener('keyup', (e) => {
        this.raw[e.code] = false;
        const k = KEYMAP[e.code];
        if (k) this.state[k] = false;
      });

      addEventListener('blur', () => {
        for (const k in this.state) this.state[k] = false;
        for (const c in this.raw) this.raw[c] = false;
      });

      /* --- כפתורי מגע --- */
      const touchEl = document.getElementById('touch');
      if (touchEl) {
        touchEl.querySelectorAll('.tbtn').forEach(btn => {
          const key = btn.dataset.key;
          const on = (e) => {
            e.preventDefault();
            this.usedTouch = true;
            if (!this.state[key]) this._queued[key] = true;
            this.state[key] = true;
            btn.classList.add('on');
            G.Audio && G.Audio.unlock();
          };
          const off = (e) => {
            e.preventDefault();
            this.state[key] = false;
            btn.classList.remove('on');
          };
          btn.addEventListener('touchstart', on, { passive: false });
          btn.addEventListener('touchend', off, { passive: false });
          btn.addEventListener('touchcancel', off, { passive: false });
          btn.addEventListener('mousedown', on);
          btn.addEventListener('mouseup', off);
          btn.addEventListener('mouseleave', off);
        });
      }

      /* --- נגיעה במסך = אישור / קפיצה בתפריטים --- */
      const canvas = document.getElementById('game');
      if (canvas) {
        const tap = (e) => {
          this.usedTouch = true;
          G.Audio && G.Audio.unlock();
          const r = canvas.getBoundingClientRect();
          const p = (e.touches && e.touches[0]) || e;
          this.tap = {
            x: ((p.clientX - r.left) / r.width) * G.W,
            y: ((p.clientY - r.top) / r.height) * G.H
          };
          this._queued.confirm = true;
        };
        canvas.addEventListener('touchstart', tap, { passive: true });
        canvas.addEventListener('mousedown', tap);
      }

      /* --- כפתור השהיה --- */
      const pb = document.getElementById('btn-pause');
      if (pb) pb.addEventListener('click', () => { this._queued.pause = true; });

      /* --- זיהוי מכשיר מגע --- */
      if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) {
        this.usedTouch = true;
      }
    },

    /* מופעל פעם אחת בכל פריים, אחרי העדכון */
    endFrame() {
      for (const k in this.state) this.prev[k] = this.state[k] || this._queued[k];
      for (const k in this._queued) this._queued[k] = false;
      for (const c in this.rawQ) this.rawQ[c] = false;
      this.tap = null;
    },

    down(k) { return !!this.state[k]; },
    pressed(k) { return !!this._queued[k] || (!!this.state[k] && !this.prev[k]); },

    /* קיצורים נוחים */
    get dirX() { return (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0); },
    get jumpDown() { return this.down('jump') || this.down('up'); },
    jumpPressed() { return this.pressed('jump') || this.pressed('up'); },
    attackPressed() { return this.pressed('attack'); },
    confirmPressed() { return this.pressed('confirm') || this.pressed('jump') || this.pressed('up'); },

    /* פאד לשחקן — קורא מקשים גולמיים, כדי ששני ילדים ישחקו על מקלדת אחת */
    makePad(codes) {
      const I = this;
      const any = (list) => { for (let i = 0; i < list.length; i++) if (I.raw[list[i]]) return true; return false; };
      const anyQ = (list) => { for (let i = 0; i < list.length; i++) if (I.rawQ[list[i]]) return true; return false; };
      return {
        codes,
        down(k) { const l = codes[k]; return l ? any(l) : false; },
        pressed(k) { const l = codes[k]; return l ? anyQ(l) : false; },
        get dirX() { return (this.down('right') ? 1 : 0) - (this.down('left') ? 1 : 0); },
        get jumpDown() { return this.down('jump'); },
        jumpPressed() { return this.pressed('jump'); },
        attackPressed() { return this.pressed('attack'); }
      };
    },

    showTouch(show) {
      const el = document.getElementById('touch');
      if (!el) return;
      el.classList.toggle('hidden', !(show && this.usedTouch));
    }
  };
})(window.G);
