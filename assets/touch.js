// Research section: a drawing of the principle. Conductive yarns run in warp and weft; a touch is found where two of them cross.
const box = document.querySelector('[data-touch]');
if (box) {
  const c = box.querySelector('canvas'), x = c.getContext('2d'), out = box.querySelector('[data-where]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const EVERY = 4, OFF = 2;
  let W, H, g, nx, ny, at = null, show = null, raf = 0;
  const css = (n) => getComputedStyle(box).getPropertyValue(n).trim();
  function size() {
    const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    g = W < 500 ? 11 : 14; nx = Math.ceil(W / g); ny = Math.ceil(H / g);
    if (!at) { at = { x: W * 0.62, y: H * 0.42 }; show = { ...at }; }
  }
  const cell = (v) => Math.max(0, Math.round((v / g - OFF - 0.5) / EVERY));
  function draw() {
    const yarn = css('--yarn'), wire = css('--wire'), hot = css('--hot');
    x.fillStyle = css('--cloth'); x.fillRect(0, 0, W, H);
    const col = cell(at.x), row = cell(at.y);
    const cond = (i) => i % EVERY === OFF;
    const reach = (d) => Math.exp(-(d * d) / (2 * (g * 4.2) ** 2));
    const put = (i, j, warp) => {
      const k = warp ? i : j, isWire = cond(k);
      const mine = isWire && (k - OFF) / EVERY === (warp ? col : row);
      const near = reach(Math.hypot((i + 0.5) * g - show.x, (j + 0.5) * g - show.y));
      x.fillStyle = mine ? hot : isWire ? wire : yarn;
      x.globalAlpha = mine ? 0.55 + 0.45 * near : (isWire ? 0.62 : 0.34) + near * 0.4;
      const a = g * 0.13, press = near * g * 0.05;
      x.beginPath();
      if (warp) x.roundRect(i * g + a + press, j * g - g * 0.1, g - 2 * a - 2 * press, g * 1.2, g * 0.3); else x.roundRect(i * g - g * 0.1, j * g + a + press, g * 1.2, g - 2 * a - 2 * press, g * 0.3);
      x.fill();
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) put(i, j, (i + j) % 2 === 0);
    x.globalAlpha = 1;
    const cx = (col * EVERY + OFF + 0.5) * g, cy = (row * EVERY + OFF + 0.5) * g;
    x.strokeStyle = hot; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, g * 1.5, 0, 7); x.stroke();
    out.textContent = `Warp line ${col + 1}, weft line ${row + 1}`;
  }
  function tick() {
    raf = 0; const k = calm.matches ? 1 : 0.2;
    show.x += (at.x - show.x) * k; show.y += (at.y - show.y) * k; draw();
    if (Math.hypot(at.x - show.x, at.y - show.y) > 0.5) raf = requestAnimationFrame(tick);
  }
  const go = (px, py) => { at = { x: Math.min(W - 1, Math.max(0, px)), y: Math.min(H - 1, Math.max(0, py)) }; if (!raf) raf = requestAnimationFrame(tick); };
  c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); go(e.clientX - r.left, e.clientY - r.top); });
  c.addEventListener('pointerdown', (e) => { const r = c.getBoundingClientRect(); go(e.clientX - r.left, e.clientY - r.top); });
  c.addEventListener('keydown', (e) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (m) { e.preventDefault(); go(at.x + m[0] * g * EVERY, at.y + m[1] * g * EVERY); }
  });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
  new ResizeObserver(() => { size(); draw(); }).observe(c);
}
