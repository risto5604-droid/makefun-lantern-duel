// Lantern Duel — all canvas drawing of fighters, HUD and banners. One clear
// job: turn game state into the picture (poses, health bars, meter, text).

const Render = {
  drawFighter(ctx, f, t) {
    const d = f.def;
    const bob = f.onGround && f.state === 'idle' ? Math.sin(t * 0.08 + (f === window.__p2 ? 1.4 : 0)) * 2 : 0;
    const cx = f.x, ground = f.y;
    ctx.save();
    ctx.translate(cx, ground + bob);
    ctx.scale(f.facing, 1);

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath(); ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();

    if (f.ko) { this.drawDown(ctx, d); ctx.restore(); return; }

    const flash = f.flash > 0;
    const body = flash ? '#ffffff' : d.body;
    const dark = flash ? '#ffe9c9' : d.dark;

    // Legs by pose.
    const legSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 14
      : f.state === 'dash' ? 20 : 0;
    ctx.fillStyle = dark;
    if (f.state === 'jump') {
      this.limb(ctx, -8, -78, -26, -6, 9); this.limb(ctx, 8, -78, 26, -6, 9);
    } else if (f.state === 'block') {
      this.limb(ctx, -6, -70, -22, -2, 10); this.limb(ctx, 6, -70, 20, -2, 10);
    } else if (f.state === 'kick') {
      this.limb(ctx, -8, -78, -20, -2, 9);
      this.kickLeg(ctx, body);
    } else {
      this.limb(ctx, -8, -78, -16 + legSwing, -2, 9);
      this.limb(ctx, 8, -78, 16 - legSwing, -2, 9);
    }

    // Torso (leaning by pose).
    const lean = f.state === 'punch' ? 10 : f.state === 'kick' ? 12 : f.state === 'hit' ? -12 : f.state === 'block' ? -6 : 3;
    ctx.save();
    ctx.translate(0, -78);
    ctx.rotate((lean * Math.PI) / 180);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-22, 0); ctx.quadraticCurveTo(-26, -52, -14, -62);
    ctx.lineTo(14, -62); ctx.quadraticCurveTo(26, -52, 22, 0);
    ctx.closePath(); ctx.fill();
    // Sash / trim.
    ctx.fillStyle = d.trim;
    ctx.fillRect(-22, -18, 44, 7);
    ctx.fillStyle = d.accent;
    ctx.beginPath(); ctx.moveTo(20, -14); ctx.lineTo(34, -4); ctx.lineTo(28, 2); ctx.lineTo(18, -6); ctx.closePath(); ctx.fill();
    // Back arm.
    ctx.fillStyle = dark;
    this.limb(ctx, -10, -52, -26, -26, 8);
    // Front arm: punch extends, block guards, special raises a palm.
    if (f.state === 'punch') {
      this.punchArm(ctx, body);
    } else if (f.state === 'block') {
      this.limb(ctx, 10, -52, 30, -44, 8);
      this.limb(ctx, 10, -52, 26, -30, 8);
    } else if (f.state === 'special') {
      this.limb(ctx, 10, -52, 34, -72, 8);
      ctx.fillStyle = d.bolt;
      ctx.beginPath(); ctx.arc(38, -76, 9 + Math.sin(t * 0.3) * 2, 0, Math.PI * 2); ctx.fill();
    } else {
      this.limb(ctx, 10, -52, 28, -28, 8);
    }
    // Head.
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(4, -76, 17, 0, Math.PI * 2); ctx.fill();
    // Hair / headband, distinct per fighter.
    if (d.id === 'kala') {
      ctx.fillStyle = d.hair;
      ctx.beginPath(); ctx.arc(2, -82, 17, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, -90); ctx.lineTo(-20, -104); ctx.lineTo(-6, -94); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -96); ctx.lineTo(4, -110); ctx.lineTo(10, -94); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -90); ctx.lineTo(22, -102); ctx.lineTo(16, -88); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = d.hair;
      ctx.beginPath(); ctx.arc(0, -82, 16, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, -84); ctx.quadraticCurveTo(-34, -60 + Math.sin(t * 0.1) * 4, -28, -38); ctx.lineTo(-20, -44); ctx.quadraticCurveTo(-24, -62, -14, -78); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = d.trim;
    ctx.fillRect(-13, -88, 34, 5);
    // Eye.
    ctx.fillStyle = '#1a0b12';
    ctx.fillRect(12, -80, 5, 3);
    ctx.restore();

    // Block shimmer.
    if (f.state === 'block') {
      ctx.strokeStyle = 'rgba(126,240,255,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(34, -80, 34, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
    }
    ctx.restore();
  },

  limb(ctx, x0, y0, x1, y1, w) {
    ctx.strokeStyle = ctx.fillStyle;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  },

  punchArm(ctx, body) {
    ctx.fillStyle = body;
    this.limb(ctx, 10, -52, 62, -58, 10);
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath(); ctx.arc(66, -58, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,209,102,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(52, -70); ctx.lineTo(74, -70); ctx.moveTo(52, -46); ctx.lineTo(74, -46); ctx.stroke();
  },

  kickLeg(ctx, body) {
    ctx.fillStyle = body;
    this.limb(ctx, 6, -78, 72, -92, 12);
    ctx.fillStyle = '#2a1410';
    ctx.beginPath(); ctx.arc(76, -92, 8, 0, Math.PI * 2); ctx.fill();
  },

  drawDown(ctx, d) {
    ctx.fillStyle = d.dark;
    ctx.save();
    ctx.translate(0, -14);
    ctx.rotate(-0.06);
    // Lying flat: legs left, torso, head right.
    ctx.beginPath(); ctx.ellipse(-30, 0, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.body;
    ctx.beginPath(); ctx.ellipse(18, -2, 36, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.skin;
    ctx.beginPath(); ctx.arc(62, -6, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = d.hair;
    ctx.beginPath(); ctx.arc(60, -12, 13, Math.PI, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Dizzy stars.
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      ctx.beginPath(); ctx.arc(62 + Math.cos(a) * 26, -52 + Math.sin(a) * 8, 3, 0, Math.PI * 2); ctx.fill();
    }
  },

  drawBolt(ctx, p, t) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
    glow.addColorStop(0, p.color);
    glow.addColorStop(0.4, 'rgba(255,255,255,0.6)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = p.color; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const a = t * 0.2 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawParticles(ctx, list) {
    for (const p of list) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.life / p.max + 0.4), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },

  // Shield-burst on a blocked hit: expanding ring + radiating hit-sparks
  // + a brief white flash. Drawn over the fighters, under the HUD.
  drawBurst(ctx, b) {
    const p = b.t / b.max; // 0 = impact, 1 = gone
    const fade = 1 - p;
    ctx.save();
    // Brief white flash frame over the scene.
    ctx.fillStyle = `rgba(255,244,220,${(0.16 * fade).toFixed(3)})`;
    ctx.fillRect(0, 0, LD.W, LD.H);
    // Bright core glow at the contact point.
    const glow = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 46);
    glow.addColorStop(0, `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`);
    glow.addColorStop(0.5, `rgba(126,240,255,${(0.55 * fade).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(126,240,255,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(b.x, b.y, 46, 0, Math.PI * 2); ctx.fill();
    // Expanding shield ring (+ a tighter white inner ring).
    ctx.strokeStyle = `rgba(126,240,255,${(0.95 * fade).toFixed(3)})`;
    ctx.lineWidth = 1 + 4 * fade;
    ctx.beginPath(); ctx.arc(b.x, b.y, 18 + p * 56, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${(0.8 * fade).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(b.x, b.y, 12 + p * 30, 0, Math.PI * 2); ctx.stroke();
    // Radiating hit-sparks.
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3;
      const r0 = 20 + p * 30, r1 = 30 + p * 52;
      ctx.strokeStyle = i % 2
        ? `rgba(255,255,255,${(0.9 * fade).toFixed(3)})`
        : `rgba(126,240,255,${(0.9 * fade).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(b.x + Math.cos(a) * r0, b.y + Math.sin(a) * r0);
      ctx.lineTo(b.x + Math.cos(a) * r1, b.y + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  },

  // HUD text: thick dark outline + optional matte backing so it stays
  // readable over the busy lantern-bridge backdrop, even downscaled.
  hudText(ctx, text, x, y, font, fill) {
    ctx.save();
    ctx.font = font;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6; // ~3px outline on each side of the glyph
    ctx.strokeStyle = 'rgba(12,4,20,0.95)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  },

  // Translucent matte box sized to the text, drawn before hudText.
  hudMatte(ctx, text, x, y, font, align) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = align;
    const w = ctx.measureText(text).width;
    const x0 = align === 'right' ? x - w - 10 : align === 'center' ? x - w / 2 - 10 : x - 10;
    ctx.fillStyle = 'rgba(10,4,18,0.55)';
    ctx.fillRect(x0, y - 30, w + 20, 40);
    ctx.restore();
  },

  drawHUD(ctx, g) {
    const p1 = g.p1, p2 = g.p2;
    ctx.save();
    // Top bar backing (taller: room for 32px names + thicker bars).
    ctx.fillStyle = 'rgba(10,4,18,0.72)';
    ctx.fillRect(0, 0, LD.W, 180);
    // Health bars.
    this.healthBar(ctx, 40, 24, 480, 38, p1.hp, p1.def, false);
    this.healthBar(ctx, LD.W - 520, 24, 480, 38, p2.hp, p2.def, true);
    // Names (32px bold, outlined, matte-backed) + titles.
    const nameFont = 'bold 32px Georgia, serif';
    const titleFont = '16px Georgia, serif';
    ctx.textAlign = 'left';
    this.hudMatte(ctx, 'P1 · ' + p1.def.name, 40, 98, nameFont, 'left');
    this.hudText(ctx, 'P1 · ' + p1.def.name, 40, 98, nameFont, '#fff');
    this.hudText(ctx, p1.def.title, 40, 124, titleFont, '#d8c9e8');
    ctx.textAlign = 'right';
    this.hudMatte(ctx, p2.def.name + ' · P2', LD.W - 40, 98, nameFont, 'right');
    this.hudText(ctx, p2.def.name + ' · P2', LD.W - 40, 98, nameFont, '#fff');
    this.hudText(ctx, p2.def.title, LD.W - 40, 124, titleFont, '#d8c9e8');
    // Round pips (flanking the timer, clear of names and bars).
    for (let i = 0; i < LD.ROUNDS_TO_WIN; i++) {
      ctx.fillStyle = i < p1.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(LD.W / 2 - 80 - i * 26, 46, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = i < p2.roundsWon ? '#ffd166' : 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(LD.W / 2 + 80 + i * 26, 46, 8, 0, Math.PI * 2); ctx.fill();
    }
    // Timer in the middle (bigger circle + 40px digits, outlined).
    ctx.fillStyle = '#1a0b26';
    ctx.beginPath(); ctx.arc(LD.W / 2, 48, 42, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center';
    this.hudText(ctx, String(Math.max(0, Math.ceil(g.timeLeft))), LD.W / 2, 62,
      'bold 40px Georgia, serif', g.timeLeft <= 10 ? '#ff5a3c' : '#fff');
    // Meter bars (below the subtitles, clear of them).
    this.meterBar(ctx, 40, 134, 480, 18, p1.meter, p1.def, false);
    this.meterBar(ctx, LD.W - 520, 134, 480, 18, p2.meter, p2.def, true);
    ctx.textAlign = 'left';
    this.hudText(ctx, p1.meter >= 25 ? 'SPECIAL READY — H' : 'METER', 40, 172,
      'bold 15px Georgia, serif', p1.meter >= 25 ? '#7ef0ff' : '#9b8bb0');
    ctx.textAlign = 'right';
    this.hudText(ctx, p2.meter >= 25 ? 'SPECIAL READY — /' : 'METER', LD.W - 40, 172,
      'bold 15px Georgia, serif', p2.meter >= 25 ? '#7ef0ff' : '#9b8bb0');
    // Round label.
    ctx.textAlign = 'center';
    this.hudText(ctx, 'ROUND ' + g.round, LD.W / 2, 118, 'bold 14px Georgia, serif', '#e8d9f5');
    ctx.restore();
  },

  healthBar(ctx, x, y, w, h, hp, def, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
    ctx.fillStyle = '#3a0d16';
    ctx.fillRect(x, y, w, h);
    const pct = Math.max(0, hp / 100);
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, def.accent);
    grad.addColorStop(1, '#ffd166');
    ctx.fillStyle = grad;
    const bw = w * pct;
    if (flip) ctx.fillRect(x + w - bw, y, bw, h);
    else ctx.fillRect(x, y, bw, h);
    // Damage flash segments.
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 1; i < 10; i++) ctx.fillRect(x + (w * i) / 10 - 1, y, 2, h);
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  },

  meterBar(ctx, x, y, w, h, meter, def, flip) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
    ctx.fillStyle = '#0d2b3a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = def.bolt;
    const bw = w * (meter / 100);
    if (flip) ctx.fillRect(x + w - bw, y, bw, h);
    else ctx.fillRect(x, y, bw, h);
    ctx.strokeStyle = 'rgba(126,240,255,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
    if (meter >= 25) {
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      const mx = flip ? x + w - (w * 25) / 100 : x + (w * 25) / 100;
      ctx.fillRect(mx - 1, y, 2, h);
    }
  },

  banner(ctx, big, small, color, t) {
    ctx.save();
    ctx.textAlign = 'center';
    const scale = 1 + Math.max(0, 0.25 - t * 0.01);
    ctx.translate(LD.W / 2, 300);
    ctx.scale(scale, scale);
    ctx.shadowColor = color || '#ff5a3c';
    ctx.shadowBlur = 34;
    ctx.fillStyle = color || '#ff5a3c';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText(big, 0, 0);
    ctx.shadowBlur = 0;
    if (small) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 26px Georgia, serif';
      ctx.fillText(small, 0, 48);
    }
    ctx.restore();
  },

  drawTitle(ctx, t, hover) {
    ctx.fillStyle = 'rgba(10,4,18,0.55)';
    ctx.fillRect(0, 0, LD.W, LD.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('T W O   P L A Y E R S   ·   O N E   B R I D G E', LD.W / 2, 108);
    ctx.shadowColor = '#ff6b35';
    ctx.shadowBlur = 40;
    ctx.fillStyle = '#fff3e0';
    ctx.font = 'bold 110px Georgia, serif';
    ctx.fillText('LANTERN DUEL', LD.W / 2, 218);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffb347';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('Kala, the crimson ember brawler — versus — Nara, the teal storm striker', LD.W / 2, 262);

    // Controls card.
    ctx.fillStyle = 'rgba(20,8,32,0.85)';
    ctx.strokeStyle = '#ffb347';
    ctx.lineWidth = 2;
    const cw = 860, ch = 190, cx = (LD.W - cw) / 2, cy = 300;
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeRect(cx, cy, cw, ch);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('HOW TO FIGHT', LD.W / 2, cy + 32);
    ctx.font = '16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('PLAYER 1 — KALA', cx + 30, cy + 66);
    ctx.fillText('PLAYER 2 — NARA', cx + 460, cy + 66);
    ctx.fillStyle = '#e8d9f5';
    ctx.fillText('A / D move · W jump · S block', cx + 30, cy + 94);
    ctx.fillText('F punch · G kick · H spirit bolt', cx + 30, cy + 120);
    ctx.fillText('← / → move · ↑ jump · ↓ block', cx + 460, cy + 94);
    ctx.fillText(', punch · . kick · / spirit bolt', cx + 460, cy + 120);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9b8bb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Punch is fast and short · Kick is slower, longer, harder · Spirit bolt costs 25 meter · Block chips 1 damage', LD.W / 2, cy + 156);
    ctx.fillText('Best of 3 rounds · 60 seconds a round · P pauses', LD.W / 2, cy + 178);

    // Start button.
    const bw = 340, bh = 64, bx = (LD.W - bw) / 2, by = 530;
    const isHover = hover && hover.x >= bx && hover.x <= bx + bw && hover.y >= by && hover.y <= by + bh;
    ctx.fillStyle = isHover ? '#ff8a4d' : '#ff6b35';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Georgia, serif';
    const pulse = 0.75 + 0.25 * Math.sin(t * 0.06);
    ctx.globalAlpha = pulse;
    ctx.fillText('FIGHT  ▶', LD.W / 2, by + 42);
    ctx.globalAlpha = 1;
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#d8c9e8';
    ctx.fillText('or press Enter — click the button or press Enter to begin', LD.W / 2, by + 96);
    return { x: bx, y: by, w: bw, h: bh };
  },

  drawPause(ctx) {
    ctx.fillStyle = 'rgba(8,3,14,0.72)';
    ctx.fillRect(0, 0, LD.W, LD.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('PAUSED', LD.W / 2, 330);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#d8c9e8';
    ctx.fillText('Press P or Esc to resume · Enter to restart the match', LD.W / 2, 380);
  },

  drawMatchEnd(ctx, winner, t) {
    ctx.fillStyle = 'rgba(10,4,18,0.55)';
    ctx.fillRect(0, 0, LD.W, LD.H);
    this.banner(ctx, winner.def.name + ' WINS!', 'The duel is decided — ' + winner.def.title, '#ffd166', t);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press Enter or click to fight again', LD.W / 2, 420);
    const bw = 300, bh = 56, bx = (LD.W - bw) / 2, by = 450;
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.fillText('REMATCH', LD.W / 2, by + 37);
    return { x: bx, y: by, w: bw, h: bh };
  },
};
