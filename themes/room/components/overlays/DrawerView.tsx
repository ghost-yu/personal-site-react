import { ui } from '../../i18n/ui';
import type { CSSProperties } from 'react';
import { tapes, workBase } from '../../data';
import { imageProps } from '../../photo';
import { formatPeriod } from '../../lib/dates';

const certs = tapes.slice(0, 6);
const pages = tapes.slice(0, 4);
const boxed = tapes.filter(t => t.boxed);

export default function DrawerView() {
  return (
    <>
      <div id="drawer-view" className="overlay" hidden role="dialog" aria-modal="true" aria-labelledby="drawer-heading-certificates">
        <div className="drawer-sheet folder" data-panel="certificates" hidden>
          <h2 id="drawer-heading-certificates"><span>{ui.certificates}</span></h2>
          <div className="cert-pile">
            {certs.map((c, i) => (
              <button key={c.slug} className="cert-sheet" type="button" data-drawer-item={c.slug} style={{ '--tilt': `${[-2, 1.5, -1, 2, -1.5][i % 5]}deg` } as CSSProperties}>
                <strong><span>{c.title}</span></strong>
                <span className="cert-meta"><span>{c.tags[0]}</span></span>
                <span className="cert-meta">{formatPeriod(c.date)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="drawer-sheet notebook" data-panel="internships" hidden>
          <h2 id="drawer-heading-internships" className="sr"><span>{ui.internships}</span></h2>
          <div className="nb-tabs" role="tablist">
            {pages.map((p, i) => (
              <button key={p.slug} className="nb-tab" type="button" role="tab" data-tab={p.slug} aria-selected={i === 0 ? 'true' : 'false'}>
                <span>{Array.from(p.shortTitle).slice(0, 3).join('')}</span>
              </button>
            ))}
          </div>
          {pages.map((p, i) => (
            <section key={p.slug} className="nb-page" data-page={p.slug} role="tabpanel" hidden={i !== 0}>
              <h3><span>{p.role}</span></h3>
              <p className="nb-org"><span>{p.title}</span></p>
              <p className="nb-when">
                {formatPeriod(p.date)} · {p.tags[0]}
              </p>
              <ul className="nb-points">
                {p.points.map((point, j) => <li key={j}>{point}</li>)}
              </ul>
              <div className="nb-photos">
                {p.gallery.slice(0, 2).map((ph, j) => (
                  <figure key={j} className="nb-photo"><img {...imageProps(ph, [320, 640])} alt={ph.alt} sizes="(max-width: 700px) 42vw, 220px" loading="lazy" decoding="async" /></figure>
                ))}
              </div>
              <p className="nb-tapes">
                <span><span>{ui.relatedTapes}</span>:</span>{' '}
                <a href={`${workBase}?tape=${p.slug}`} data-tape={p.slug}>▶ {p.title}</a>
              </p>
            </section>
          ))}
        </div>

        <div className="drawer-sheet crate" data-panel="tapes" hidden>
          <h2 id="drawer-heading-tapes"><span>{ui.moreTapes}</span></h2>
          <ul className="crate-tapes">
            {boxed.map((t) => (
              <li key={t.slug}>
                <a href={`${workBase}?tape=${t.slug}`} data-tape={t.slug} style={{ '--tape': t.color } as CSSProperties}>
                  <strong>{t.title}</strong>
                  <span><span>{t.summary}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="drawer-buttons">
          <button id="drawer-lang" className="paper-x" type="button" aria-label="切换到海边手记">海边</button>
          <button id="drawer-close" className="paper-x" type="button"><span aria-hidden="true">✕</span><span className="sr"><span>{ui.close}</span></span></button>
        </div>
      </div>

      <div id="drawer-item-view" className="overlay" hidden role="dialog" aria-modal="true" aria-labelledby="drawer-item-heading">
        <div id="drawer-item-body" className="paper-big"></div>
        <button id="drawer-item-close" className="paper-x" type="button"><span aria-hidden="true">✕</span><span className="sr"><span>{ui.close}</span></span></button>
      </div>
    </>
  );
}
