// Moving previews play only while they are on screen. A model starts inside its page when asked.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clips = [...document.querySelectorAll('.media video[data-clip]')];
const seen = new IntersectionObserver((list) => list.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting && !calm.matches) { if (!v.src) v.src = v.dataset.clip; v.play().catch(() => {}); } else v.pause();
}), { threshold: 0.35 });
clips.forEach((v) => seen.observe(v));
calm.addEventListener('change', () => clips.forEach((v) => { if (calm.matches) v.pause(); }));

const stage = document.querySelector('[data-stage]');
if (stage) {
  const run = document.querySelector('[data-run]');
  run?.addEventListener('click', (e) => {
    if (innerWidth < 900 || e.metaKey || e.ctrlKey || e.shiftKey) return; // small screens open the model on its own page
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = run.href; f.title = stage.dataset.stage; f.allow = 'fullscreen';
    f.onload = () => { try { [...f.contentDocument.querySelectorAll('a')].filter((a) => a.textContent.trim() === 'Back to portfolio').forEach((a) => { (a.classList.contains('pf-link') ? a : a.closest('header,nav,.pf-bar') || a).style.display = 'none'; }); f.contentWindow.dispatchEvent(new Event('resize')); } catch { /* opened as a file */ } };
    stage.replaceChildren(f); stage.classList.add('on'); stage.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); f.focus();
    run.hidden = true;
  }, { once: true });
}
