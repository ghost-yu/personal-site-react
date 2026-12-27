// Size the room before hydration as soon as the SVG has been parsed.
export const fitRoom = `
  (() => {
    const svg = document.getElementById('room');
    const layouts = JSON.parse(svg.dataset.layouts);
    const mq = matchMedia('(max-aspect-ratio: 1/1)');
    const apply = () => {
      const key = mq.matches ? 'mobile' : 'desktop';
      const l = layouts[key];
      // Grow the base box to the screen's aspect so there is no letterbox:
      // wider screens extend sideways, taller screens extend the wall and floor evenly.
      const [x0, y0, w, h] = l.viewBox.split(' ').map(Number);
      const a = innerWidth / innerHeight;
      const vb = a > w / h ? [x0 - (h * a - w) / 2, y0, h * a, h] : [x0, y0 - (w / a - h) / 2, w, w / a];
      svg.setAttribute('viewBox', vb.map((n) => n.toFixed(1)).join(' '));
      svg.dataset.layout = key;
      for (const [id, t] of Object.entries(l.places)) {
        const el = svg.querySelector(\`[data-place="\${CSS.escape(id)}"]\`);
        if (el) el.setAttribute('transform', t);
      }
      document.dispatchEvent(new CustomEvent('room:layout', { detail: key }));
    };
    apply();
    mq.addEventListener('change', apply);
    let raf = 0;
    addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(apply); });
  })();
`;
