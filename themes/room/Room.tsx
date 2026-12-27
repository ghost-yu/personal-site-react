import { useEffect } from 'react';
import Head from 'next/head';
import { base, origin, url } from '../../lib/site';
import Studio from './components/scene/Studio';
import Hologram from './components/overlays/Hologram';
import TvScreen from './components/overlays/TvScreen';
import BoardView from './components/overlays/BoardView';
import DrawerView from './components/overlays/DrawerView';
import RadioPrompt from './components/overlays/RadioPrompt';
import { ui } from './i18n/ui';
import { me, storageKey, tapes, templates, workBase } from './data';
import { fitRoom } from './scripts/fit';

const siteUrl = origin + workBase;
const title = me.name + '的工作室';
const sea = url('/work/sea/');

// This must run before the first paint. An explicit tape always wins over
// remembered preferences, including when opening a project from the sea.
const startup = `
(() => {
  const params = new URLSearchParams(location.search);
  try {
    const viewKey = ${JSON.stringify(storageKey('work.view'))};
    if (params.get('view') === 'room') {
      localStorage.setItem(viewKey, 'room');
    } else if (
      !params.has('tape') &&
      performance.getEntriesByType('navigation')[0]?.type === 'navigate' &&
      localStorage.getItem(viewKey) === 'sea'
    ) {
      location.replace(${JSON.stringify(sea)});
      return;
    }
    if (localStorage.getItem(${JSON.stringify(storageKey('portfolio.hinted'))})) {
      document.documentElement.classList.add('hinted');
    }
  } catch {}
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !params.has('tape')) {
    document.documentElement.classList.add('intro-pending');
  }
})();`;

export default function Room() {
  useEffect(() => {
    // A room owns its entire document. Its native links do full navigations,
    // and the module is evaluated once, including in React strict mode.
    void import('./scripts/main');
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="description" content={me.about} />
        <title>{title}</title>
        <link rel="icon" type="image/svg+xml" href={workBase + 'favicon.svg'} />
        <link rel="canonical" href={siteUrl} />
        <meta name="theme-color" content="#3b2a20" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={siteUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={me.about} />
        <link rel="stylesheet" href={workBase + 'room/fonts.css'} />
        <link rel="stylesheet" href={workBase + 'room/room.css'} />
        <link rel="stylesheet" href={workBase + 'room/crt.css'} />
        <noscript><style>{'#project-index { position: static; width: auto; height: auto; clip: auto; margin: 24px; padding: 16px; background: #fbf3cf; overflow: visible; }'}</style></noscript>
        <script dangerouslySetInnerHTML={{ __html: startup }} />
      </Head>
      <main>
        <h1 className="sr">{title}</h1>
        <noscript>
          <nav id="project-index" aria-label="全部作品">
            <a href={base}>首页</a> · <a href={sea}>海边手记</a> · <a href={workBase + 'projects/'}>工作方法</a>
            <ul>
              {tapes.map(t => <li key={t.slug}><a href={workBase + 'projects/' + t.slug + '/'}>{t.title}</a></li>)}
            </ul>
          </nav>
        </noscript>
        <Studio />
        <script dangerouslySetInnerHTML={{ __html: fitRoom }} />
      </main>
      <footer className="fan-note"><span>{ui.fanNote}</span></footer>
      <Hologram />
      <TvScreen />
      <BoardView />
      <DrawerView />
      <RadioPrompt />
      <div hidden dangerouslySetInnerHTML={{ __html: templates }} />
    </>
  );
}
