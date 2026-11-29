// Lantern Duel — game state machine. One clear job: own the match flow
// (title → intro → fight → round end → match end), the round timer, and the
// deterministic ?shot= staging used for reproducible screenshots.

const Game = {
  phase: 'title', // title | intro | fight | roundEnd | matchEnd | paused
  prevPhase: 'fight',
  round: 1,
  timeLeft: LD.ROUND_TIME,
  frame: 0,
  bannerT: 0,
  hitstop: 0,
  shake: 0,
  koSlow: 0,
  koFlash: 0,
  burst: null, // {x, y, t, max} — shield-burst FX on a blocked hit
  p1: null,
  p2: null,
  projectiles: [],
  particles: [],
  sparks: [],
  roundWinner: null,
  matchWinner: null,
  staged: null, // 'start' | 'play' | 'bolt' | 'end' when ?shot= is set
  seed: 20261129,
  titleBtn: null,
  rematchBtn: null,

  init() {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    const seed = parseInt(params.get('seed') || '20261129', 10);
    this.seed = Number.isFinite(seed) ? seed : 20261129;
    Stage.init(this.seed);
    this.resetMatch();
    if (shot === 'start' || shot === 'play' || shot === 'bolt' || shot === 'end') {
      this.staged = shot;
      this.stageShot(shot);
    }
    window.__game = this; // exposed for headless play-testing
    window.__p1 = this.p1;
    window.__p2 = this.p2;
  },

  resetMatch() {
    // Title pose: fighters flank the title card; startMatch moves them in.
    this.p1 = makeFighter(LD.FIGHTERS.kala, 170, 1);
    this.p2 = makeFighter(LD.FIGHTERS.nara, 1110, -1);
    window.__p1 = this.p1;
    window.__p2 = this.p2;
    this.projectiles = [];
    this.particles = [];
    this.sparks = [];
    this.round = 1;
    this.timeLeft = LD.ROUND_TIME;
    this.roundWinner = null;
    this.matchWinner = null;
    this.hitstop = 0;
    this.shake = 0;
    this.koSlow = 0;
    this.koFlash = 0;
    this.burst = null;
    this.phase = this.staged ? this.phase : 'title';
    this.bannerT = 0;
  },

  resetRound() {
    const w1 = this.p1.roundsWon, w2 = this.p2.roundsWon;
    this.p1 = makeFighter(LD.FIGHTERS.kala, 430, 1);
    this.p2 = makeFighter(LD.FIGHTERS.nara, 850, -1);
    this.p1.roundsWon = w1;
    this.p2.roundsWon = w2;
    window.__p1 = this.p1;
    window.__p2 = this.p2;
    this.projectiles = [];
    this.particles = [];
    this.sparks = [];
    this.timeLeft = LD.ROUND_TIME;
    this.roundWinner = null;
    this.hitstop = 0;
    this.shake = 0;
    this.koSlow = 0;
    this.koFlash = 0;
    this.burst = null;
    this.phase = 'intro';
    this.bannerT = 0;
  },

  // Shield-burst FX: a bright ring + radiating sparks + a brief white flash
  // at the point where a hit is blocked (bolt or melee). Lives ~16 frames.
  addBurst(x, y) {
    this.burst = { x, y, t: 0, max: 16 };
  },

  startMatch() {
    this.resetMatch();
    this.p1.x = 430; this.p2.x = 850;
    this.phase = 'intro';
    this.bannerT = 0;
    AudioSys.bell();
  },

  // Deterministic staged scenes for screenshots: fixed poses, fixed health,
  // fixed timer, frozen time — the same URL always renders the same frame.
  stageShot(shot) {
    const rnd = makeSeededRandom(this.seed);
    if (shot === 'start') {
      this.phase = 'title';
      this.p1.x = 170; this.p1.state = 'idle';
      this.p2.x = 1110; this.p2.state = 'idle';
      return;
    }
    if (shot === 'play') {
      // Mid-fight: Kala's punch connecting on Nara, sparks flying.
      this.phase = 'fight';
      this.round = 1;
      this.timeLeft = 47;
      this.p1.x = 600; this.p1.y = LD.GROUND_Y; this.p1.facing = 1;
      this.p1.state = 'punch'; this.p1.attack = 'punch'; this.p1.stateT = 5;
      this.p1.hp = 82; this.p1.meter = 41;
      this.p2.x = 672; this.p2.y = LD.GROUND_Y; this.p2.facing = -1;
      this.p2.state = 'hit'; this.p2.hitstun = 8; this.p2.flash = 4;
      this.p2.hp = 64; this.p2.meter = 58;
      this.p2.roundsWon = 0; this.p1.roundsWon = 0;
      this.frame = 120;
      this.bannerT = 80; // past the FIGHT! banner so the hit reads clearly
      for (let i = 0; i < 26; i++) {
        const a = rnd() * Math.PI * 2;
        this.sparks.push({
          x: 668, y: 505, vx: Math.cos(a) * (3 + rnd() * 7), vy: Math.sin(a) * 5 - 1,
          life: 14, max: 20, color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#ffd166' : '#ff7b54'), size: 4 + rnd() * 5,
        });
      }
      return;
    }
    if (shot === 'bolt') {
      // Nara's spirit bolt bursting on Kala's guard.
      this.phase = 'fight';
      this.round = 2;
      this.timeLeft = 33;
      this.p1.x = 420; this.p1.y = LD.GROUND_Y; this.p1.facing = 1;
      this.p1.state = 'block'; this.p1.blocking = true;
      this.p1.hp = 55; this.p1.meter = 12; this.p1.roundsWon = 1;
      this.p2.x = 900; this.p2.y = LD.GROUND_Y; this.p2.facing = -1;
      this.p2.state = 'special'; this.p2.attack = 'special'; this.p2.stateT = 16;
      this.p2.hp = 71; this.p2.meter = 30; this.p2.roundsWon = 0;
      this.projectiles.push({
        x: 462, y: LD.GROUND_Y - 105, vx: -10, owner: this.p2,
        dmg: 12, r: 15, life: 60, color: '#7ef0ff',
      });
      // The bolt has just met Kala's guard: freeze the shield-burst
      // mid-expansion so the collision reads in a still frame.
      this.burst = { x: 452, y: LD.GROUND_Y - 95, t: 4, max: 16 };
      for (let i = 0; i < 16; i++) {
        const a = rnd() * Math.PI * 2;
        this.sparks.push({
          x: 452, y: LD.GROUND_Y - 95, vx: Math.cos(a) * (3 + rnd() * 7), vy: Math.sin(a) * 5 - 1,
          life: 14, max: 20, color: i % 3 === 0 ? '#ffffff' : (i % 3 === 1 ? '#7ef0ff' : '#ffd166'), size: 4 + rnd() * 5,
        });
      }
      this.frame = 200;
      this.bannerT = 80; // past the FIGHT! banner so the bolt reads clearly
      return;
    }
    if (shot === 'end') {
      // Round decided: Nara down, Kala victorious, K.O. banner up.
      this.phase = 'roundEnd';
      this.round = 2;
      this.timeLeft = 12;
      this.p1.x = 560; this.p1.y = LD.GROUND_Y; this.p1.facing = 1;
      this.p1.state = 'idle'; this.p1.hp = 48; this.p1.meter = 73;
      this.p1.roundsWon = 2;
      this.p2.x = 760; this.p2.y = LD.GROUND_Y; this.p2.facing = -1;
      this.p2.state = 'ko'; this.p2.ko = true; this.p2.hp = 0; this.p2.meter = 20;
      this.p2.roundsWon = 0;
      this.roundWinner = this.p1;
      this.matchWinner = this.p1;
      this.bannerT = 30;
      this.frame = 300;
    }
  },

  update() {
    this.frame++;
    AudioSys.musicTick();
    if (this.staged) return; // staged shots are frozen frames

    // Pause toggle.
    if (Input.hit('KeyP') || Input.hit('Escape')) {
      if (this.phase === 'paused') { this.phase = this.prevPhase; AudioSys.ui(); }
      else if (this.phase !== 'title' && this.phase !== 'matchEnd') {
        this.prevPhase = this.phase; this.phase = 'paused'; AudioSys.ui();
      }
    }

    if (this.phase === 'title') {
      if (Input.hit('Enter') || Input.hit('Space')) this.startMatch();
      else if (Input.mouse.clicked && this.titleBtn) {
        const m = Input.mouse;
        if (m.x >= this.titleBtn.x && m.x <= this.titleBtn.x + this.titleBtn.w &&
            m.y >= this.titleBtn.y && m.y <= this.titleBtn.y + this.titleBtn.h) this.startMatch();
      }
      return;
    }

    if (this.phase === 'paused') {
      if (Input.hit('Enter')) this.startMatch();
      return;
    }

    if (this.phase === 'matchEnd') {
      if (Input.hit('Enter') || Input.hit('Space')) this.startMatch();
      else if (Input.mouse.clicked && this.rematchBtn) {
        const m = Input.mouse;
        if (m.x >= this.rematchBtn.x && m.x <= this.rematchBtn.x + this.rematchBtn.w &&
            m.y >= this.rematchBtn.y && m.y <= this.rematchBtn.y + this.rematchBtn.h) this.startMatch();
      }
      return;
    }

    if (this.phase === 'intro') {
      this.bannerT++;
      if (this.bannerT > 110) {
        this.phase = 'fight';
        this.bannerT = 0;
        AudioSys.bell();
      }
      return;
    }

    // KO slow-mo beat: the action crawls for ~45 frames with a white
    // flash while the loser drops, then the K.O. banner comes up.
    if (this.phase === 'koSlow') {
      this.koSlow--;
      this.koFlash = Math.max(0, this.koFlash - 1);
      if (this.koSlow % 3 === 0) {
        updateParticles(this.particles);
        updateParticles(this.sparks);
      }
      if (this.koSlow <= 0) { this.phase = 'roundEnd'; this.bannerT = 0; }
      return;
    }

    if (this.phase === 'roundEnd') {
      this.bannerT++;
      updateParticles(this.particles);
      updateParticles(this.sparks);
      if (this.bannerT > 150) {
        if (this.matchWinner) { this.phase = 'matchEnd'; this.bannerT = 0; AudioSys.roundWin(); }
        else { this.round++; this.resetRound(); }
      }
      return;
    }

    // Fight phase.
    if (this.hitstop > 0) { this.hitstop--; return; }
    this.bannerT++;

    // Round timer (60 fps).
    if (this.frame % 60 === 0) {
      this.timeLeft--;
      if (this.timeLeft <= 0) { this.endRound(null); return; }
    }

    const in1 = Input.readPlayer(Input.P1);
    const in2 = Input.readPlayer(Input.P2);
    const hpBefore1 = this.p1.hp, hpBefore2 = this.p2.hp;
    updateFighter(this.p1, this.p2, in1, this.projectiles, this.particles, this.sparks);
    updateFighter(this.p2, this.p1, in2, this.projectiles, this.particles, this.sparks);
    updateProjectiles(this.projectiles, [this.p1, this.p2], this.particles, this.sparks);
    updateParticles(this.particles);
    updateParticles(this.sparks);
    if (this.burst) {
      this.burst.t++;
      if (this.burst.t >= this.burst.max) this.burst = null;
    }

    // A damaging hit freezes the action briefly and shakes the screen.
    if (this.p2.hp < hpBefore2 || this.p1.hp < hpBefore1) {
      this.hitstop = 4;
      this.shake = 7;
    }
    this.shake = Math.max(0, this.shake - 1);

    // Keep fighters from walking through each other.
    const minGap = 56;
    if (Math.abs(this.p1.x - this.p2.x) < minGap && this.p1.onGround && this.p2.onGround) {
      const mid = (this.p1.x + this.p2.x) / 2;
      const dir = this.p1.x < this.p2.x ? -1 : 1;
      this.p1.x = mid + dir * (minGap / 2);
      this.p2.x = mid - dir * (minGap / 2);
    }

    if (this.p1.hp <= 0 || this.p2.hp <= 0) {
      this.endRound(this.p1.hp <= 0 ? this.p2 : this.p1);
    }
  },

  endRound(winner) {
    if (!winner) winner = this.p1.hp >= this.p2.hp ? this.p1 : this.p2;
    const loser = winner === this.p1 ? this.p2 : this.p1;
    winner.roundsWon++;
    loser.ko = true;
    loser.state = 'ko';
    loser.attack = null;
    loser.hitstun = 0;
    this.roundWinner = winner;
    this.phase = 'koSlow';
    this.bannerT = 0;
    this.koSlow = 45; // KO slow-mo beat
    this.koFlash = 16;
    this.shake = 12;
    AudioSys.ko();
    if (winner.roundsWon >= LD.ROUNDS_TO_WIN) this.matchWinner = winner;
  },

  draw(ctx) {
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    Stage.draw(ctx, this.frame);
    // Title-screen fighters pose behind the title card.
    if (this.phase === 'title') {
      Render.drawFighter(ctx, this.p1, this.frame);
      Render.drawFighter(ctx, this.p2, this.frame);
    }
    for (const p of this.projectiles) Render.drawBolt(ctx, p, this.frame);
    if (this.phase !== 'title') {
      Render.drawFighter(ctx, this.p1, this.frame);
      Render.drawFighter(ctx, this.p2, this.frame);
    }
    Render.drawParticles(ctx, this.particles);
    Render.drawParticles(ctx, this.sparks);
    if (this.burst) Render.drawBurst(ctx, this.burst);

    if (this.phase === 'title') {
      this.titleBtn = Render.drawTitle(ctx, this.frame, Input.mouse);
    } else {
      Render.drawHUD(ctx, this);
      if (this.phase === 'intro') {
        Render.banner(ctx, 'ROUND ' + this.round, 'First to win 2 rounds takes the duel', '#ffd166', this.bannerT);
      } else if (this.phase === 'fight' && this.bannerT < 70) {
        Render.banner(ctx, 'FIGHT!', '', '#ff5a3c', this.bannerT);
      } else if (this.phase === 'roundEnd') {
        Render.banner(ctx, 'K.O.!', this.roundWinner.def.name + ' takes round ' + this.round, '#ff5a3c', this.bannerT);
      } else if (this.phase === 'matchEnd') {
        this.rematchBtn = Render.drawMatchEnd(ctx, this.matchWinner, this.bannerT);
      } else if (this.phase === 'paused') {
        Render.drawPause(ctx);
      }
    }
    // KO white flash over everything, fading fast.
    if (this.koFlash > 0) {
      ctx.fillStyle = `rgba(255,244,220,${(this.koFlash * 0.028).toFixed(3)})`;
      ctx.fillRect(0, 0, LD.W, LD.H);
    }
    ctx.restore();
  },
};
