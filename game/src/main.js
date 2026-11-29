// Lantern Duel — bootstrap and frame loop. One clear job: wire the canvas,
// input and game together and run 60 fps.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

Input.init(canvas);
Game.init();

let last = performance.now();
function frame(now) {
  const dt = now - last;
  last = now;
  // Fixed-step feel: run one update per animation frame (60 fps target).
  Game.update();
  Game.draw(ctx);
  Input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
