// Lantern Duel — shared constants and move data.
// One clear job: every number the fighters, stage and HUD agree on lives here.

const LD = {};
LD.W = 1280;
LD.H = 720;
LD.GROUND_Y = 600;
LD.GRAVITY = 0.9;
LD.JUMP_VEL = -16.5;
LD.WALK_SPEED = 4.2;
LD.DASH_SPEED = 9.5;
LD.ROUND_TIME = 60;
LD.ROUNDS_TO_WIN = 2;

LD.MOVES = {
  punch:   { name: 'Ember Jab',   range: 82,  dmg: 6,  startup: 4,  active: 3, recovery: 10, hitstun: 15, knockback: 4.5, meterGain: 9,  spark: '#ffd166' },
  kick:    { name: 'Lantern Kick', range: 122, dmg: 10, startup: 9,  active: 4, recovery: 17, hitstun: 21, knockback: 9,   meterGain: 13, spark: '#ff7b54' },
  special: { name: 'Spirit Bolt', cost: 25, dmg: 12, startup: 13, active: 2, recovery: 20, hitstun: 24, knockback: 11,  meterGain: 0,  spark: '#7ef0ff', speed: 10 },
};

LD.FIGHTERS = {
  kala: {
    id: 'kala', name: 'KALA', title: 'Crimson Ember Brawler',
    body: '#c62f3b', dark: '#7e1d26', trim: '#ffb347', skin: '#f2c29b',
    hair: '#3d0c11', accent: '#ff6b35', bolt: '#ffb347',
    blurb: 'A brawler who learned to fight by lamplight.',
  },
  nara: {
    id: 'nara', name: 'NARA', title: 'Teal Storm Striker',
    body: '#0f8a8a', dark: '#07565c', trim: '#7ef0ff', skin: '#e8b98d',
    hair: '#0b2e33', accent: '#2dd4bf', bolt: '#7ef0ff',
    blurb: 'A striker fast as the storm over the bay.',
  },
};

// Tiny deterministic RNG (mulberry32) so ?shot= scenes stage identically.
function makeSeededRandom(seed) {
  let a = seed >>> 0;
  return function seededRandom() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
