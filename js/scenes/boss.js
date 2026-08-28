/* ============================================================
   קרב הסיום — סוניק נגד ד"ר אגמן
   ============================================================ */
(function (G) {
  'use strict';
  const U = G.U;

  const MAX_HP = 6;

  G.Engine_addBoss = function () {
    G.Engine.add('boss', {
      canPause: true,
      needsTouch: true,

      enter(params) {
        this.stepIndex = params.step;
        this.variant = params.variant || null;
        this.restart();
      },

      restart() {
        const council = this.variant === 'council';
        this.council = council;
        const L = council ? G.LEVELS.councilArena() : G.LEVELS.bossArena();
        this.L = L;
        this.play = new G.LevelPlay(L, { mode: 'boss', hazards: true });
        this.play.player.opt.canRoll = true;
        this.t = 0;
        this.boss = {
          x: 700, y: 210, vx: 0, vy: 0,
          hp: council ? MAX_HP + 3 : MAX_HP, maxHp: council ? MAX_HP + 3 : MAX_HP,
          state: 'intro', timer: 1.6, invuln: 0, dieT: 0,
          homeY: 200, angry: false, tilt: 0
        };
        this.bombs = [];
        this.minions = council ? [
          { which: 'tall', x: 300, y: 150, ph: 0, t: 0 },
          { which: 'small', x: 1180, y: 160, ph: 2.1, t: 0 }
        ] : [];
        this.finished = false;
        this.resultT = 0;
        this.banner = 0;
        this.ringTimer = 0;
        this.cheerT = 0;
        /* טבעות התחלה */
        for (let i = 0; i < 6; i++) L.ring(320 + i * 40, 456);
        for (let i = 0; i < 6; i++) L.ring(920 + i * 40, 456);
        G.Audio.music('boss');
        if (council) this.play.say('שלושה אגמנים! קפצו על הגדול!', 3.6, '#ff9a8a', 300);
      },

      spawnRings() {
        const L = this.L;
        const alive = L.rings.filter(r => !r.got).length;
        if (alive > 4) return;
        const bx = U.rand(240, 1160);
        for (let i = 0; i < 5; i++) L.ring(bx + i * 38, 440);
      },

      hitBoss() {
        const b = this.boss;
        if (b.invuln > 0 || b.state === 'defeated') return;
        b.hp--;
        b.invuln = 1.15;
        b.state = 'hurt';
        b.timer = 0.85;
        b.vx = 0; b.vy = -180;
        G.Audio.sfx('break');
        G.Engine.shake(13, 0.5);
        G.Engine.freeze(0.08);
        G.Engine.flash('#ffffff', 0.4);
        G.Engine.particles.burst(b.x, b.y + 14, 26, {
          kind: 'square', color: ['#ffd447', '#ff6a4a', '#c9d4e0'], speedMax: 320, lifeMax: 0.9
        });
        if (b.hp <= 0) {
          b.state = 'defeated'; b.timer = 0;
          G.Audio.music('victory');
          G.Save.addRings(this.play.ringsCollected);
        } else if (b.hp <= Math.floor(b.maxHp / 2)) {
          b.angry = true;
        }
      },

      update(dt) {
        this.t += dt;
        if (this.banner < 2) this.banner += dt * 0.8;
        const p = this.play.player;
        const b = this.boss;

        this.play.update(dt);
        this.ringTimer -= dt;
        if (this.ringTimer <= 0) { this.spawnRings(); this.ringTimer = 4; }

        if (b.invuln > 0) b.invuln -= dt;

        /* ---- התנהגות הבוס ---- */
        const speedK = 1 + (b.maxHp - b.hp) * 0.16;
        b.timer -= dt;
        switch (b.state) {
          case 'intro':
            b.y = U.lerp(b.y, b.homeY, dt * 3);
            if (b.timer <= 0) { b.state = 'hover'; b.timer = 1.6; }
            break;

          case 'hover': {
            const target = U.clamp(p.x, 240, 1260);
            b.vx = U.approach(b.vx, (target - b.x) * 1.4, 700 * dt * speedK);
            b.vx = U.clamp(b.vx, -220 * speedK, 220 * speedK);
            b.x += b.vx * dt;
            b.y = b.homeY + Math.sin(this.t * 2) * 14;
            if (b.timer <= 0) {
              b.state = Math.random() < (b.hp <= Math.floor(b.maxHp / 2) ? 0.55 : 0.35) ? 'aim' : 'bomb';
              b.timer = b.state === 'aim' ? 0.7 : 0.35;
            }
            break;
          }

          case 'bomb':
            b.y = b.homeY + Math.sin(this.t * 2) * 14;
            if (b.timer <= 0) {
              this.bombs.push({ x: b.x, y: b.y + 30, vx: U.rand(-40, 40), vy: 60, t: 0 });
              G.Audio.sfx('zap');
              b.state = 'hover';
              b.timer = U.rand(1.0, 1.8) / speedK;
            }
            break;

          case 'aim':
            b.y = b.homeY + Math.sin(this.t * 9) * 5;
            b.tilt = Math.sin(this.t * 22) * 0.06;
            if (b.timer <= 0) {
              b.state = 'swoop';
              b.timer = 1.25;
              b.swoopX = p.x; b.swoopY = Math.min(470, p.y - 26);
              G.Audio.sfx('zap');
            }
            break;

          case 'swoop': {
            const k = 1 - U.clamp(b.timer / 1.25, 0, 1);
            const e = k < 0.45 ? U.easeInCubic(k / 0.45) : 1 - U.easeOutCubic((k - 0.45) / 0.55);
            b.y = U.lerp(b.homeY, b.swoopY, e);
            b.x = U.lerp(b.x, b.swoopX, dt * 2.4);
            b.tilt = e * 0.22;
            if (b.timer <= 0) { b.state = 'recover'; b.timer = 0.7 / speedK; b.tilt = 0; }
            break;
          }

          case 'recover':
            b.y = U.lerp(b.y, b.homeY, dt * 3.4);
            if (b.timer <= 0) { b.state = 'hover'; b.timer = U.rand(0.8, 1.5) / speedK; }
            break;

          case 'hurt':
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.vy += 240 * dt;
            b.tilt = Math.sin(this.t * 26) * 0.14;
            if (Math.random() < dt * 24) G.Engine.particles.smoke(b.x + U.rand(-24, 24), b.y + 18, 'rgba(60,60,70,.5)');
            if (b.timer <= 0) { b.state = 'recover'; b.timer = 0.5; b.tilt = 0; }
            break;

          case 'defeated':
            b.dieT = (b.dieT || 0) + dt;
            b.x += Math.sin(b.dieT * 6) * 60 * dt;
            b.y += 60 * dt * Math.min(3, b.dieT);
            b.tilt = Math.sin(b.dieT * 9) * 0.3;
            if (Math.random() < dt * 40) {
              G.Engine.particles.smoke(b.x + U.rand(-30, 30), b.y + U.rand(-10, 20), 'rgba(70,70,80,.55)');
              G.Engine.particles.burst(b.x + U.rand(-30, 30), b.y, 3, {
                color: ['#ffd447', '#ff6a4a'], speedMax: 130, lifeMax: 0.6
              });
            }
            if (b.dieT > 2.2 && !this.finished) {
              this.finished = true;
              G.Engine.shake(18, 0.8);
              G.Engine.flash('#ffffff', 0.9);
              G.Audio.sfx('break');
              G.Engine.particles.burst(b.x, b.y, 60, {
                kind: 'square', color: ['#ffd447', '#ff6a4a', '#ffffff'], speedMax: 460, lifeMax: 1.4
              });
            }
            break;
        }
        b.x = U.clamp(b.x, 200, 1300);

        /* ---- עוזרי המועצה ---- */
        for (const m of this.minions) {
          m.t += dt;
          m.y = (m.which === 'tall' ? 150 : 160) + Math.sin(m.t * 1.5 + m.ph) * 18;
          m.x += Math.sin(m.t * 0.6 + m.ph) * 30 * dt;
          if (b.state !== 'defeated' && m.t > 2.2 + m.ph) {
            m.t = 0;
            this.bombs.push({ x: m.x, y: m.y + 30, vx: U.rand(-30, 30), vy: 50, t: 0 });
            G.Audio.sfx('zap');
          }
        }

        /* ---- פצצות ---- */
        for (const bo of this.bombs) {
          bo.t += dt;
          bo.vy += 620 * dt;
          bo.x += bo.vx * dt;
          bo.y += bo.vy * dt;
          if (Math.random() < dt * 20) G.Engine.particles.smoke(bo.x, bo.y, 'rgba(90,90,100,.4)');
          if (bo.y > 512) {
            bo.dead = true;
            G.Audio.sfx('thud');
            G.Engine.shake(5, 0.2);
            G.Engine.particles.burst(bo.x, 512, 16, {
              color: ['#ff9a3d', '#ffd447', '#8a8aa5'], speedMax: 230, lifeMax: 0.7, angle: -Math.PI / 2, spread: 1.4
            });
            if (Math.abs(p.x - bo.x) < 56 && p.y > 440) {
              const r = p.hurt(bo.x); if (r) this.play.scatterRings(r.lost);
            }
          }
          if (!bo.dead && U.circleRect(bo.x, bo.y, 15, p.box)) {
            bo.dead = true;
            const r = p.hurt(bo.x); if (r) this.play.scatterRings(r.lost);
            G.Engine.particles.burst(bo.x, bo.y, 14, { color: ['#ff9a3d', '#ffd447'], speedMax: 220, lifeMax: 0.6 });
          }
        }
        this.bombs = this.bombs.filter(x => !x.dead && x.y < 700);

        /* ---- פגיעה בבוס ---- */
        if (b.state !== 'defeated') {
          const pod = { x: b.x - 46, y: b.y - 6, w: 92, h: 40 };
          /* מכה או קליע — אותו כלל כמו במיני־בוסים */
          if (b.invuln <= 0 && this.play.attackHits(pod, b)) this.hitBoss();
          if (U.aabb(p.box, pod)) {
            const stomping = p.vy > 40 && (p.y - 12) <= pod.y + 22;
            if (stomping || (p.state === 'roll' && Math.abs(p.vx) > 200)) {
              p.vy = -660; p.noCut = true;
              this.hitBoss();
            } else if (b.invuln <= 0) {
              const r = p.hurt(b.x); if (r) this.play.scatterRings(r.lost);
            }
          }
        }

        if (this.finished) {
          this.resultT += dt;
          this.cheerT += dt;
          if (this.resultT > 1.6 && (G.Input.pressed('confirm') || G.Input.pressed('jump') || G.Input.tap)) {
            G.Save.complete(this.stepIndex);
            G.nextStep(this.stepIndex);
          }
        }
      },

      draw(ctx) {
        this.play.draw(ctx);
        const b = this.boss;
        ctx.save();
        this.play.worldTransform(ctx);

        /* פצצות */
        for (const bo of this.bombs) {
          ctx.save();
          ctx.translate(bo.x, bo.y); ctx.rotate(bo.t * 5);
          ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.2832);
          G.Art.fo(ctx, '#33333f', 2.2);
          ctx.beginPath(); ctx.arc(-5, -5, 4, 0, 6.2832);
          ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
          ctx.strokeStyle = '#c8571f'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(6, -11); ctx.quadraticCurveTo(14, -18, 10, -24); ctx.stroke();
          ctx.beginPath(); ctx.arc(10, -26, 3 + Math.sin(bo.t * 22) * 1.4, 0, 6.2832);
          ctx.fillStyle = '#ffd447'; ctx.fill();
          ctx.restore();
        }

        /* עוזרי המועצה */
        for (const m of this.minions) {
          G.Art.councilPod(ctx, m.which, m.x, m.y, {
            t: this.t + m.ph, facing: m.x > this.play.player.x ? -1 : 1, angry: true, scale: 0.82
          });
        }

        /* הבוס */
        if (!(b.invuln > 0 && Math.floor(b.invuln * 20) % 2 === 0 && b.state !== 'defeated')) {
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.tilt || 0);
          G.Art.eggmobile(ctx, 0, 0, {
            t: this.t, facing: b.x > this.play.player.x ? -1 : 1,
            angry: b.angry, scale: 1.12
          });
          ctx.restore();
        }

        /* סימן אזהרה בזמן צלילה */
        if (b.state === 'aim') {
          ctx.save();
          ctx.globalAlpha = 0.5 + Math.sin(this.t * 20) * 0.3;
          U.text(ctx, '!', b.x, b.y - 78, { size: 46, color: '#ff5a4a', outline: 8 });
          ctx.restore();
        }

        /* חברים מריעים בצדדים */
        const cheer = this.council ? ['nine', 'dread', 'thorn', 'tails', 'knuckles', 'amy'] : ['tails', 'knuckles', 'amy', 'cream', 'silver', 'shadow'];
        cheer.forEach((f, i) => {
          const side = i % 2 === 0 ? 1 : -1;
          const x = side > 0 ? 34 + Math.floor(i / 2) * 44 : 1466 - Math.floor(i / 2) * 44;
          G.Art.char(ctx, f, x, 520, {
            t: this.t + i, scale: 0.62, facing: side, anim: 'idle',
            armUp: true, smile: 'big'
          });
        });

        ctx.restore();

        /* HUD */
        G.UI.hud(ctx, { t: this.t, rings: this.play.player.rings,
          shield: this.play.player.shield,
          shieldP: this.play.shieldProgress / this.play.shieldNeed });

        /* פס חיים של הבוס */
        const bw = 380, bx = (G.W - bw) / 2;
        U.text(ctx, this.council ? 'מועצת הכאוס' : 'ד"ר אגמן', G.W / 2, 28, { size: 20, color: '#ff9a8a' });
        G.UI.bar(ctx, bx, 42, bw, 20, Math.max(0, b.hp) / b.maxHp, '#ff5a4a', '#ffd447');
        for (let i = 1; i < b.maxHp; i++) {
          const x = bx + 3 + (i / b.maxHp) * (bw - 6);
          ctx.fillStyle = 'rgba(8,12,34,.7)';
          ctx.fillRect(x - 1, 45, 2, 14);
        }

        if (this.banner < 1.6) {
          ctx.save();
          ctx.globalAlpha = U.clamp(1.6 - this.banner, 0, 1);
          G.UI.banner(ctx, 'קרב הסיום', 'נגד ד"ר אגמן!', Math.min(1, this.banner * 2));
          ctx.restore();
        }

        if (this.finished) {
          const k = U.clamp(this.resultT * 1.4, 0, 1);
          ctx.save(); ctx.globalAlpha = k * 0.6;
          ctx.fillStyle = '#060a20'; ctx.fillRect(0, 0, G.W, G.H);
          ctx.restore();
          G.UI.confetti(ctx, this.resultT, k);
          ctx.save(); ctx.globalAlpha = k;
          G.UI.resultCard(ctx, {
            k,
            title: this.council ? 'ניצחת את המועצה!' : 'ניצחת את אגמן!',
            rows: [
              ['פגיעות שספגת', String(this.play.hits)],
              ['טבעות', String(this.play.ringsCollected)],
              ['חברים', G.Save.data.rescued.length + ' / 6']
            ],
            hint: this.resultT > 1.6 ? 'לחצו רווח כדי להמשיך' : ''
          });
          ctx.restore();
        }
      }
    });
  };
})(window.G);
