// The works on one yarn. Straight in preparation, interlacing in weaving, looped in knitting.
const box = document.querySelector('[data-yarn]');
const svg = box.querySelector('svg'), items = [...box.querySelectorAll('.stop')];
const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width:60rem)');
let marks = [], shown = null, seen = false, wait = 0;

function curve() {
  const top = box.getBoundingClientRect().top, H = box.offsetHeight, x = svg.clientWidth / 2;
  const at = (el) => { const r = el.getBoundingClientRect(); return r.top - top + (wide.matches ? r.height / 2 : 18); };
  const pts = items.map((el) => ({ y: at(el), form: el.closest('[data-form]').dataset.form }));
  let d = `M${x} 0`, y = 0;
  marks = pts.map((p) => {
    const h = p.y - y;
    if (p.form === 'weave') { const n = Math.max(2, 2 * Math.round(h / 44)), s = h / n; for (let i = 0; i < n; i++) d += `q${i % 2 ? -11 : 11} ${s / 2} 0 ${s}`; }
    else if (p.form === 'loop') { const n = Math.max(1, Math.round(h / 21)), s = h / n; for (let i = 1; i <= n * 28; i++) { const t = (i / 28) * 2 * Math.PI; d += `L${(x + 10 * Math.sin(t)).toFixed(1)} ${(y + (s * i) / 28 - 8.5 * (1 - Math.cos(t))).toFixed(1)}`; } }
    else d += `V${p.y}`;
    y = p.y;
    return { y, d };
  });
  svg.setAttribute('viewBox', `0 0 ${x * 2} ${H}`);
  const probe = document.createElementNS(svg.namespaceURI, 'path');
  marks.forEach((m) => { probe.setAttribute('d', m.d); m.len = probe.getTotalLength(); });
  svg.innerHTML = `<path class="ply" d="${d}"/><path class="twist" d="${d}"/><path class="run" d="${d}"/>${marks.map((m) => `<circle cx="${x}" cy="${m.y}" r="5"/>`).join('')}`;
  const run = svg.querySelector('.run');
  run.style.strokeDasharray = `${probe.getTotalLength() + 9} 99999`;
  paint();
}
function paint() {
  const i = items.indexOf(shown), run = svg.querySelector('.run');
  if (!run || i < 0) return;
  run.style.strokeDashoffset = parseFloat(run.style.strokeDasharray) - marks[i].len;
  svg.querySelectorAll('circle').forEach((c, n) => { c.classList.toggle('past', n < i); c.classList.toggle('now', n === i); });
}
function clip() {
  items.forEach((el) => {
    const v = el.querySelector('video'); if (!v) return;
    if (el === shown && seen && !calm.matches) { if (!v.src) v.src = v.dataset.clip; v.play().catch(() => {}); } else v.pause();
  });
}
// Pictures come one at a time, the chosen one first, so the first is never kept waiting by the rest.
function fetchPicture(el) {
  const im = el.querySelector('img');
  el.classList.add('ready'); im.loading = 'eager';
  return im.decode().catch(() => {});
}
async function fetchAll() { for (const el of items) { if (wide.matches) await fetchPicture(el); } }
function show(el) {
  if (el === shown) return;
  fetchPicture(el); el.offsetWidth; // the picture must exist before it can slide in
  shown?.classList.remove('on'); shown = el; el.classList.add('on');
  paint(); clip();
}
items.forEach((el) => {
  el.addEventListener('pointerenter', (e) => { if (!wide.matches || e.pointerType !== 'mouse') return; clearTimeout(wait); wait = setTimeout(show, 70, el); });
  el.addEventListener('focusin', () => show(el));
});
// On a phone the yarn follows the work nearest the middle of the screen.
let tick = 0;
addEventListener('scroll', () => {
  if (wide.matches || !seen || tick) return;
  tick = requestAnimationFrame(() => {
    tick = 0; const mid = innerHeight * 0.45;
    const gap = (el) => { const r = el.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid); };
    show(items.reduce((a, b) => (gap(b) < gap(a) ? b : a)));
  });
}, { passive: true });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; clip(); }, { threshold: 0.02 }).observe(box);
calm.addEventListener('change', clip);
new ResizeObserver(curve).observe(box);
box.classList.add('live');
curve(); show(items[0]); fetchAll();
wide.addEventListener('change', fetchAll);
document.fonts?.ready.then(curve);
