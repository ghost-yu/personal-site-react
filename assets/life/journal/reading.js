// Local window controls for the journal. No network or page tracking.
(() => {
  const root = document.documentElement;
  const control = key => document.querySelector('[data-paper="' + key + '"]');
  const tab = control('open');
  const expand = control('max');
  const crt = control('crt');
  const time = document.querySelector('.journal-tray time');
  if (!tab || !expand || !crt || !time || !control('min')) return;
  const clock = new Intl.DateTimeFormat('en-GB', {hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'});
  let timer;
  function tick() {
    clearTimeout(timer);
    time.textContent = clock.format(new Date());
    if (!document.hidden) timer = setTimeout(tick, 1010 - Date.now() % 1000);
  }
  tick();
  document.addEventListener('visibilitychange', tick);
  // Several short closing sections can share the same final scroll position.
  const entries = Array.from(document.querySelectorAll('.toc a[href^="#"]'));
  if (entries.length) {
    const lastSection = () => {
      const page = document.scrollingElement;
      if (page.scrollHeight <= innerHeight || page.scrollHeight - page.scrollTop - innerHeight > 2) return;
      const requested = entries.find(a => a.hash === location.hash);
      const heading = requested && document.getElementById(requested.hash.slice(1));
      const active = heading && heading.getBoundingClientRect().top >= 0 ? requested : entries.at(-1);
      entries.forEach(a => a.classList.toggle('toc-active', a === active));
    };
    window.addEventListener('scroll', lastSection, {passive:true});
    window.addEventListener('hashchange', lastSection);
    window.addEventListener('load', lastSection);
  }
  function scanlines(on) {
    root.classList.toggle('no-lines', !on);
    crt.setAttribute('aria-pressed', String(on));
    crt.textContent = on ? 'CRT' : 'LCD';
  }
  try { scanlines(localStorage.getItem('journal-display') !== 'lcd'); } catch {}
  crt.addEventListener('click', () => {
    scanlines(root.classList.contains('no-lines'));
    try { localStorage.setItem('journal-display', crt.textContent.toLowerCase()); } catch {}
  });
  function minimize(on) {
    root.classList.toggle('paper-hidden', on);
    tab.setAttribute('aria-expanded', String(!on));
    tab.title = on ? '还原阅读窗口' : '回到文章开头';
    if (on) tab.focus({preventScroll: true});
  }
  control('min').addEventListener('click', () => minimize(true));
  tab.addEventListener('click', () => {
    if (root.classList.contains('paper-hidden')) {
      minimize(false);
      control('min').focus({preventScroll: true});
    } else {
      window.scrollTo(0, 0);
    }
  });
  expand.addEventListener('click', () => {
    const wide = root.classList.toggle('paper-wide');
    expand.setAttribute('aria-pressed', String(wide));
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector('#globalsearch.active')) return;
    if (root.classList.contains('paper-hidden')) minimize(false);
    else if (root.classList.contains('paper-wide')) expand.click();
  }, true);
})();
