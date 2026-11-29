// Lantern Duel — keyboard + mouse input. One clear job: turn raw key and
// click events into per-player intents the fighter update reads each frame.

const Input = {
  keys: {},
  pressed: {}, // edge-triggered: true only on the frame the key went down
  read: {}, // codes whose edge was read this frame (endFrame clears only those)
  mouse: { x: 0, y: 0, clicked: false },

  // P1: A/D move, W jump, S block, F punch, G kick, H special.
  // P2: Arrows move/jump/block, comma punch, period kick, slash special.
  P1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', punch: 'KeyF', kick: 'KeyG', special: 'KeyH' },
  P2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', punch: 'Comma', kick: 'Period', special: 'Slash' },

  init(canvas) {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      if (!this.keys[e.code]) this.pressed[e.code] = true;
      this.keys[e.code] = true;
      AudioSys.ensure();
      AudioSys.startMusic();
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });
    window.addEventListener('blur', () => { this.keys = {}; });
    canvas.addEventListener('mousemove', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (LD.W / r.width);
      this.mouse.y = (e.clientY - r.top) * (LD.H / r.height);
    });
    canvas.addEventListener('mousedown', (e) => {
      const r = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - r.left) * (LD.W / r.width);
      this.mouse.y = (e.clientY - r.top) * (LD.H / r.height);
      this.mouse.clicked = true;
      AudioSys.ensure();
      AudioSys.startMusic();
    });
  },

  down(code) { this.read[code] = true; return !!this.keys[code]; },
  hit(code) { this.read[code] = true; return !!this.pressed[code]; }, // edge: read once per frame
  endFrame() {
    // Clear only edges the game actually read this frame. An edge pressed
    // during hitstop / intro / KO slow-mo / round end — frames where update
    // returns before reading input — survives to the next frame that reads
    // it, instead of being silently dropped. (A real player mashing punch
    // through a hit used to lose the input ~1 time in 10.)
    for (const code in this.read) delete this.pressed[code];
    this.read = {};
    this.mouse.clicked = false;
  },

  // Read one player's movement + attack intents for this frame.
  readPlayer(map) {
    return {
      left: this.down(map.left),
      right: this.down(map.right),
      jump: this.hit(map.jump),
      block: this.down(map.block),
      punch: this.hit(map.punch),
      kick: this.hit(map.kick),
      special: this.hit(map.special),
    };
  },
};
