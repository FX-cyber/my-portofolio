/* Pixel Motion Graphics System: grid-aligned canvas signals & kinetic pixel UI accents. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(pointer: fine)');
  const COLORS = ['#367beb', '#279c59', '#f5cc38', '#ef5035'];
  const GRID = 32;

  const isDisabled = () =>
    reduced.matches ||
    document.body.classList.contains('motion-paused') ||
    document.hidden;

  // 1. Hero kinetic pixel equalizer strip (textless), portrait scanline, and floating pixel sprites
  const heroRole = document.querySelector('.hero-copy h2');
  if (heroRole) {
    const telemetry = document.createElement('div');
    telemetry.className = 'pixel-telemetry';
    telemetry.setAttribute('aria-hidden', 'true');
    telemetry.innerHTML =
      '<i class="telemetry-dot"></i>' +
      '<div class="telemetry-bars">' +
      Array.from({ length: 7 }, (_, i) => `<i style="--bar-i:${i}"></i>`).join('') +
      '</div>';
    heroRole.after(telemetry);
  }

  const photoFrame = document.querySelector('.photo-frame');
  if (photoFrame) {
    const scanline = document.createElement('div');
    scanline.className = 'photo-scanline';
    scanline.setAttribute('aria-hidden', 'true');
    photoFrame.append(scanline);
  }

  const hero = document.querySelector('.hero');
  if (hero) {
    const sprites = document.createElement('div');
    sprites.className = 'hero-motion-sprites';
    sprites.setAttribute('aria-hidden', 'true');
    sprites.innerHTML = '<i></i><i></i><i></i>';
    hero.append(sprites);
  }

  // 2. Section header stepped motion bars
  document.querySelectorAll('.section-title').forEach(title => {
    const bar = document.createElement('div');
    bar.className = 'section-motion-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML =
      '<div class="section-motion-blocks">' +
      [0, 1, 2, 3].map(i => `<i style="--b-i:${i}"></i>`).join('') +
      '</div>' +
      '<div class="section-motion-track"></div>' +
      '<span class="section-motion-cursor"></span>';
    title.append(bar);
  });

  // 3. Scroll-scene divider pixel chevrons
  document.querySelectorAll('.scroll-scene-divider').forEach(band => {
    const strip = document.createElement('div');
    strip.className = 'divider-motion-strip';
    strip.setAttribute('aria-hidden', 'true');
    strip.innerHTML =
      '<span>» » »</span>' +
      [0, 1, 2, 3].map(i => `<i style="--d-i:${i}"></i>`).join('');
    band.append(strip);
  });

  // 4. Full-viewport stepped pixel motion graphic canvas
  const canvas = document.createElement('canvas');
  canvas.id = 'pixelMotionCanvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');

  let width = 0, height = 0, dpr = 1;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const packets = [];
  const glyphs = [];
  let musicEnergy = 0;

  function snap(value) {
    return Math.round(value / GRID) * GRID;
  }

  function spawnPacket() {
    const cols = Math.max(2, Math.floor(width / GRID));
    const rows = Math.max(2, Math.floor(height / GRID));
    const horizontal = Math.random() < 0.5;
    const edgeBand = Math.random() < 0.72;
    let col = Math.floor(Math.random() * cols);
    if (edgeBand && cols > 8) {
      col = Math.random() < 0.5 ? Math.floor(Math.random() * 3) : cols - 1 - Math.floor(Math.random() * 3);
    }
    const row = Math.floor(Math.random() * rows);
    const dir = horizontal
      ? { x: Math.random() < 0.5 ? 1 : -1, y: 0 }
      : { x: 0, y: Math.random() < 0.5 ? 1 : -1 };
    packets.push({
      x: col * GRID,
      y: row * GRID,
      dx: dir.x,
      dy: dir.y,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      trail: [],
      life: 18 + ((Math.random() * 18) | 0),
      stepSize: 8
    });
  }

  function spawnGlyph(customX, customY) {
    const x = customX !== undefined ? snap(customX) : snap(Math.random() * width);
    const y = customY !== undefined ? snap(customY) : snap(Math.random() * height);
    glyphs.push({
      x,
      y,
      kind: Math.random() < 0.55 ? 'cross' : 'box',
      color: COLORS[(Math.random() * COLORS.length) | 0],
      frame: 0,
      maxFrames: 12
    });
  }

  let lastPointerEcho = 0;
  window.addEventListener('pointermove', event => {
    if (!finePointer.matches || isDisabled()) return;
    const now = performance.now();
    if (now - lastPointerEcho < 180 || glyphs.length > 18) return;
    lastPointerEcho = now;
    spawnGlyph(event.clientX, event.clientY);
  }, { passive: true });

  document.addEventListener('portfolio-beat', event => {
    musicEnergy = event.detail?.energy || 0;
    if (!isDisabled() && musicEnergy > 0.25 && packets.length < 14) {
      spawnPacket();
    }
  });

  // Seed initial subtle packets
  for (let i = 0; i < 6; i++) spawnPacket();

  let lastTick = 0;
  let rafId = 0;

  function drawFrame(now) {
    rafId = 0;
    if (isDisabled()) {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    const stepInterval = musicEnergy > 0.2 ? 55 : 85;
    if (now - lastTick >= stepInterval) {
      lastTick = now;
      const dark = document.body.classList.contains('dark');
      const baseAlpha = dark ? 0.34 : 0.26;

      ctx.clearRect(0, 0, width, height);

      const maxPackets = width < 760 ? 5 : 10;
      if (packets.length < maxPackets && Math.random() < 0.35) spawnPacket();
      if (glyphs.length < 8 && Math.random() < 0.14) spawnGlyph();

      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        p.x += p.dx * p.stepSize;
        p.y += p.dy * p.stepSize;
        p.life--;

        // Turn 90 degrees cleanly at grid intersections
        if (p.x % GRID === 0 && p.y % GRID === 0 && Math.random() < 0.28) {
          if (p.dx !== 0) {
            p.dx = 0;
            p.dy = Math.random() < 0.5 ? 1 : -1;
          } else {
            p.dy = 0;
            p.dx = Math.random() < 0.5 ? 1 : -1;
          }
        }

        ctx.fillStyle = p.color;
        p.trail.forEach((pt, idx) => {
          ctx.globalAlpha = baseAlpha * ((idx + 1) / (p.trail.length + 1)) * 0.65;
          ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
        });
        ctx.globalAlpha = baseAlpha * 1.35;
        ctx.fillRect(p.x - 3, p.y - 3, 6, 6);

        if (p.life <= 0 || p.x < -32 || p.x > width + 32 || p.y < -32 || p.y > height + 32) {
          packets.splice(i, 1);
        }
      }

      for (let i = glyphs.length - 1; i >= 0; i--) {
        const g = glyphs[i];
        const progress = g.frame / g.maxFrames;
        const size = progress < 0.5 ? 4 + Math.floor(progress * 12) : 10 - Math.floor((progress - 0.5) * 12);
        const s = Math.max(2, size);
        ctx.fillStyle = g.color;
        ctx.globalAlpha = baseAlpha * (1 - progress * 0.75);

        if (g.kind === 'cross') {
          ctx.fillRect(g.x - s, g.y - 2, s * 2, 4);
          ctx.fillRect(g.x - 2, g.y - s, 4, s * 2);
        } else {
          ctx.fillRect(g.x - s, g.y - s, s * 2, 2);
          ctx.fillRect(g.x - s, g.y + s - 2, s * 2, 2);
          ctx.fillRect(g.x - s, g.y - s, 2, s * 2);
          ctx.fillRect(g.x + s - 2, g.y - s, 2, s * 2);
        }

        g.frame++;
        if (g.frame >= g.maxFrames) glyphs.splice(i, 1);
      }
      ctx.globalAlpha = 1;
    }

    rafId = requestAnimationFrame(drawFrame);
  }

  function syncLoop() {
    if (isDisabled()) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      ctx.clearRect(0, 0, width, height);
      return;
    }
    if (!rafId) rafId = requestAnimationFrame(drawFrame);
  }

  document.addEventListener('visibilitychange', syncLoop);
  reduced.addEventListener('change', syncLoop);
  document.querySelector('.motion-toggle')?.addEventListener('click', syncLoop);
  syncLoop();
})();
