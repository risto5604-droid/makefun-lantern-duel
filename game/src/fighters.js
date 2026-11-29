// Lantern Duel — fighters, projectiles and particles. One clear job: the
// combat model — movement, attacks with distinct reach and recovery, block,
// hitstun, knockback, meter and spirit bolts — plus the hit-spark particles.

function makeFighter(def, x, facing) {
  return {
    def, x, y: LD.GROUND_Y, vx: 0, vy: 0, facing,
    w: 58, h: 148,
    hp: 100, meter: 0, roundsWon: 0,
    state: 'idle', stateT: 0, attack: null, attackHasHit: false,
    blocking: false, onGround: true,
    hitstun: 0, flash: 0, dashT: 0, dashDir: 0, lastTap: 0, lastTapDir: 0,
    walkPhase: 0, ko: false,
  };
}

function fighterCenter(f) { return { x: f.x, y: f.y - f.h * 0.55 }; }
function fighterFront(f) { return f.x + f.facing * (f.w / 2); }

function startAttack(f, kind) {
  const mv = LD.MOVES[kind];
  if (kind === 'special') {
    if (f.meter < mv.cost || !f.onGround) return false;
    f.meter -= mv.cost;
  }
  f.state = kind;
  f.stateT = 0;
  f.attack = kind;
  f.attackHasHit = false;
  f.vx = 0;
  if (kind === 'special') AudioSys.bolt(); else AudioSys.whiff();
  return true;
}

function attackFrame(f) {
  const mv = LD.MOVES[f.attack];
  const t = f.stateT;
  if (t < mv.startup) return 'startup';
  if (t < mv.startup + mv.active) return 'active';
  if (t < mv.startup + mv.active + mv.recovery) return 'recovery';
  return 'done';
}

function updateFighter(f, foe, input, projectiles, particles, sparks) {
  f.flash = Math.max(0, f.flash - 1);
  if (f.ko) { f.vx *= 0.8; f.x += f.vx; return; }
  if (f.hitstun > 0) {
    f.hitstun--;
    f.x += f.vx;
    f.vx *= 0.82;
    if (f.hitstun === 0) f.state = 'idle';
    f.x = clampToStage(f);
    return;
  }

  // Face the foe while grounded and free.
  if (f.onGround && (f.state === 'idle' || f.state === 'walk')) {
    f.facing = foe.x >= f.x ? 1 : -1;
  }

  // Attacks run their own timeline.
  if (f.attack) {
    const phase = attackFrame(f);
    f.stateT++;
    if (phase === 'active' && !f.attackHasHit) {
      if (f.attack === 'special') {
        spawnBolt(f, projectiles);
        f.attackHasHit = true;
      } else {
        tryHit(f, foe, particles, sparks);
      }
    }
    if (phase === 'done') { f.attack = null; f.state = 'idle'; f.stateT = 0; }
    f.x = clampToStage(f);
    return;
  }

  // Blocking: hold the key, grounded, not mid-attack.
  f.blocking = !!(input.block && f.onGround);
  if (f.blocking) { f.state = 'block'; f.vx = 0; return; }

  // Jump.
  if (input.jump && f.onGround) {
    f.vy = LD.JUMP_VEL; f.onGround = false; f.state = 'jump'; AudioSys.jump();
  }

  // Walk / dash (double-tap a direction to dash).
  let move = 0;
  if (input.left) move -= 1;
  if (input.right) move += 1;
  if (move !== 0) {
    if (f.onGround) {
      if ((input.left && f.lastTapDir === -1) || (input.right && f.lastTapDir === 1)) {
        if (performance.now() - f.lastTap < 260) { f.dashT = 12; f.dashDir = move; }
      }
      f.lastTap = performance.now(); f.lastTapDir = move;
    }
    const speed = f.dashT > 0 ? LD.DASH_SPEED : LD.WALK_SPEED;
    f.vx = move * speed;
    if (f.onGround) { f.state = f.dashT > 0 ? 'dash' : 'walk'; f.walkPhase += 0.25; }
  } else {
    f.vx = 0;
    if (f.onGround) f.state = 'idle';
  }
  f.dashT = Math.max(0, f.dashT - 1);

  // Attacks (edge-triggered inputs).
  if (input.punch && f.onGround) startAttack(f, 'punch');
  else if (input.kick && f.onGround) startAttack(f, 'kick');
  else if (input.special && f.onGround) startAttack(f, 'special');

  // Gravity + ground.
  f.vy += LD.GRAVITY;
  f.y += f.vy;
  f.x += f.vx;
  if (f.y >= LD.GROUND_Y) {
    f.y = LD.GROUND_Y; f.vy = 0;
    if (!f.onGround) { f.state = 'idle'; spawnDust(f, particles); }
    f.onGround = true;
  } else {
    f.onGround = false;
    if (!f.attack) f.state = 'jump';
  }
  f.x = clampToStage(f);
}

function clampToStage(f) {
  return Math.max(50, Math.min(LD.W - 50, f.x));
}

function tryHit(att, def, particles, sparks) {
  const mv = LD.MOVES[att.attack];
  const reach = fighterFront(att) + att.facing * mv.range;
  const defFront = def.x - def.facing * (def.w / 2);
  const defBack = def.x + def.facing * (def.w / 2);
  const inRange = att.facing === 1
    ? (reach >= Math.min(defFront, defBack) && fighterFront(att) <= Math.max(defFront, defBack) + 10)
    : (reach <= Math.max(defFront, defBack) && fighterFront(att) >= Math.min(defFront, defBack) - 10);
  if (!inRange) return;
  att.attackHasHit = true;
  applyHit(att, def, mv, particles, sparks);
}

function applyHit(att, def, mv, particles, sparks) {
  const blocked = def.blocking && def.onGround && def.facing === -att.facing;
  if (blocked) {
    def.hp = Math.max(0, def.hp - 1);
    def.vx = att.facing * 2;
    def.meter = Math.min(100, def.meter + 4);
    spawnSparks(sparks, fighterFront(def), def.y - 95, 6, '#7ef0ff');
    Game.addBurst(fighterFront(def), def.y - 95);
    AudioSys.block();
    return;
  }
  def.hp = Math.max(0, def.hp - mv.dmg);
  def.hitstun = mv.hitstun;
  def.state = 'hit';
  def.attack = null;
  def.vx = att.facing * mv.knockback;
  def.flash = 6;
  def.meter = Math.min(100, def.meter + 6);
  att.meter = Math.min(100, att.meter + mv.meterGain);
  spawnSparks(sparks, fighterFront(def), def.y - 100, 14, mv.spark);
  spawnSparks(sparks, fighterFront(def), def.y - 70, 8, '#ffffff');
  if (att.attack === 'punch') AudioSys.punch(); else AudioSys.kick();
}

function spawnBolt(f, projectiles) {
  projectiles.push({
    x: fighterFront(f) + f.facing * 20, y: f.y - 105,
    vx: f.facing * LD.MOVES.special.speed,
    owner: f, dmg: LD.MOVES.special.dmg, r: 15, life: 110,
    color: f.def.bolt,
  });
}

function updateProjectiles(projectiles, fighters, particles, sparks) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx;
    p.life--;
    spawnSparks(sparks, p.x, p.y, 1, p.color);
    const foe = fighters.find((f) => f !== p.owner);
    if (foe && !foe.ko) {
      const dx = Math.abs(p.x - foe.x);
      const dy = Math.abs(p.y - (foe.y - 90));
      if (dx < foe.w / 2 + p.r && dy < 90) {
        applyHit(p.owner, foe, LD.MOVES.special, particles, sparks);
        projectiles.splice(i, 1);
        continue;
      }
    }
    if (p.life <= 0 || p.x < -40 || p.x > LD.W + 40) projectiles.splice(i, 1);
  }
}

function spawnSparks(sparks, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 2 + Math.random() * 6;
    sparks.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1,
      life: 10 + Math.random() * 10, max: 20, color,
      size: 2 + Math.random() * 4,
    });
  }
}

function spawnDust(f, particles) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: f.x + (Math.random() - 0.5) * 50, y: LD.GROUND_Y - 2,
      vx: (Math.random() - 0.5) * 2, vy: -0.5 - Math.random(),
      life: 14 + Math.random() * 8, max: 22, color: '#c9a37e', size: 3 + Math.random() * 3,
    });
  }
}

function updateParticles(list) {
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life--;
    if (p.life <= 0) list.splice(i, 1);
  }
}
