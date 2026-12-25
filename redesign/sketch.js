/* Only for the sketches: links to pages that are not drawn here say so instead of leading nowhere. */
(() => {
  // the page around the sketches keeps its buttons in step with what is on show
  if (parent !== window) parent.postMessage({ sketch: location.pathname.split('/').pop() }, '*');
  let note, timer;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.getAttribute('href')[0] !== '/') return;
    e.preventDefault();
    if (!note) {
      note = document.createElement('p');
      note.setAttribute('role', 'status');
      note.style.cssText = 'position:fixed;left:50%;bottom:24px;translate:-50% 0;z-index:99;margin:0;padding:10px 16px;border-radius:12px;background:#0b1220;color:#fff;font:15px/1.4 -apple-system,system-ui,sans-serif;white-space:nowrap;transition:opacity .25s;pointer-events:none';
      document.body.append(note);
    }
    note.textContent = 'That page isn’t part of this sketch.';
    note.style.opacity = 1;
    clearTimeout(timer);
    timer = setTimeout(() => { note.style.opacity = 0; }, 1900);
  });
  for (const m of document.querySelectorAll('.nav__menu')) {
    document.addEventListener('click', (e) => { if (!m.contains(e.target) || e.target.closest('a')) m.open = false; });
    m.addEventListener('keydown', (e) => { if (e.key === 'Escape') { m.open = false; m.querySelector('summary').focus(); } });
  }
})();
