// Lantern Duel — the floating lantern bridge at dusk. One clear job: draw
// the stage (sky, moon, mountains, bridge, lanterns, embers) behind the fight.

const Stage = {
  embers: [],

  init(seed) {
    const rnd = makeSeededRandom(seed || 20261129);
    this.embers = [];
    for (let i = 0; i < 46; i++) {
      this.embers.push({
        x: rnd() * LD.W, y: 120 + rnd() * 470,
        r: 1 + rnd() * 2.6, s: 0.25 + rnd() * 0.7,
        hue: rnd() < 0.6 ? '255,170,80' : '255,110,90',
        phase: rnd() * Math.PI * 2,
      });
    }
  },

  draw(ctx, t) {
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, LD.H);
    sky.addColorStop(0, '#2b1040');
    sky.addColorStop(0.45, '#7a2b4d');
    sky.addColorStop(0.75, '#e2603f');
    sky.addColorStop(1, '#2a0e2e');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LD.W, LD.H);

    // Stars fading in at the top.
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173.3) % LD.W, sy = (i * 97.7) % 150;
      ctx.globalAlpha = 0.25 + 0.35 * Math.sin(t * 0.02 + i);
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.globalAlpha = 1;

    // Low moon with halo.
    const mg = ctx.createRadialGradient(1080, 130, 10, 1080, 130, 130);
    mg.addColorStop(0, 'rgba(255,236,190,0.9)');
    mg.addColorStop(0.25, 'rgba(255,220,150,0.35)');
    mg.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(930, 0, 300, 280);
    ctx.fillStyle = '#ffedbe';
    ctx.beginPath(); ctx.arc(1080, 130, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(230,190,120,0.5)';
    ctx.beginPath(); ctx.arc(1062, 118, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1096, 146, 12, 0, Math.PI * 2); ctx.fill();

    // Far mountains.
    ctx.fillStyle = '#3d1746';
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.lineTo(180, 330); ctx.lineTo(360, 460); ctx.lineTo(560, 300);
    ctx.lineTo(760, 470); ctx.lineTo(960, 340); ctx.lineTo(1120, 450);
    ctx.lineTo(1280, 380); ctx.lineTo(1280, 620); ctx.lineTo(0, 620);
    ctx.closePath(); ctx.fill();

    // Near hills + pagoda silhouette.
    ctx.fillStyle = '#2a0e33';
    ctx.beginPath();
    ctx.moveTo(0, 560); ctx.lineTo(220, 470); ctx.lineTo(430, 555);
    ctx.lineTo(700, 480); ctx.lineTo(980, 560); ctx.lineTo(1280, 500);
    ctx.lineTo(1280, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
    this.drawPagoda(ctx, 88, 470);
    this.drawPagoda(ctx, 1150, 500);

    // Hanging lantern strings across the sky.
    this.drawLanternString(ctx, 0, 60, 1280, 150, t);
    this.drawLanternString(ctx, 0, 150, 1280, 235, t + 2);

    // The floating bridge deck.
    const deck = ctx.createLinearGradient(0, LD.GROUND_Y, 0, LD.H);
    deck.addColorStop(0, '#5a3a28');
    deck.addColorStop(0.12, '#7a4f33');
    deck.addColorStop(1, '#2c1a12');
    ctx.fillStyle = deck;
    ctx.fillRect(0, LD.GROUND_Y, LD.W, LD.H - LD.GROUND_Y);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    for (let x = 0; x < LD.W; x += 64) ctx.fillRect(x, LD.GROUND_Y, 3, LD.H - LD.GROUND_Y);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(0, LD.GROUND_Y, LD.W, 4);
    // Rope rails.
    ctx.strokeStyle = '#c89b6a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 512); ctx.quadraticCurveTo(640, 545, 1280, 512); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 470); ctx.quadraticCurveTo(640, 500, 1280, 470); ctx.stroke();
    // Rail posts with small lanterns.
    for (let x = 40; x < LD.W; x += 160) {
      ctx.fillStyle = '#4a2c1c';
      ctx.fillRect(x - 4, 470, 8, LD.GROUND_Y - 470);
      this.drawLantern(ctx, x, 452, 13, t + x * 0.01);
    }

    // Drifting embers.
    for (const e of this.embers) {
      const ey = e.y - ((t * e.s * 8 + e.phase * 40) % 480);
      const yy = ey < 60 ? ey + 480 : ey;
      ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.03 + e.phase));
      ctx.fillStyle = `rgba(${e.hue},0.9)`;
      ctx.beginPath(); ctx.arc(e.x + Math.sin(t * 0.02 + e.phase) * 12, yy, e.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  drawPagoda(ctx, x, baseY) {
    ctx.fillStyle = '#1c0a26';
    ctx.fillRect(x - 16, baseY - 90, 32, 90);
    for (let i = 0; i < 3; i++) {
      const w = 84 - i * 18, y = baseY - 92 - i * 30;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + w / 2 - 8, y - 12); ctx.lineTo(x - w / 2 + 8, y - 12);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 3, y - 26, 6, 16);
    }
  },

  drawLantern(ctx, x, y, r, t) {
    const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 3.2);
    glow.addColorStop(0, 'rgba(255,170,70,0.55)');
    glow.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
    const sway = Math.sin(t * 0.02 + x) * 3;
    ctx.fillStyle = '#ff5a3c';
    ctx.beginPath(); ctx.ellipse(x + sway, y, r * 0.78, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.ellipse(x + sway, y, r * 0.5, r * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7a2b12';
    ctx.fillRect(x + sway - 3, y - r - 4, 6, 4);
    ctx.fillRect(x + sway - 3, y + r, 6, 4);
  },

  drawLanternString(ctx, x0, y0, x1, y1, t) {
    ctx.strokeStyle = 'rgba(20,8,20,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y1 + 40, x1, y1); ctx.stroke();
    for (let i = 1; i < 7; i++) {
      const px = x0 + ((x1 - x0) * i) / 7;
      const py = y0 + (y1 - y0) * (i / 7) + Math.sin((i / 7) * Math.PI) * 40;
      this.drawLantern(ctx, px, py + 16, 11, t + i);
    }
  },
};
