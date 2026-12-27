import React, { Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ui } from '../../i18n/ui';
import { formatPeriod } from '../../lib/dates';
import { imageProps } from '../../photo';
import type { RoomData, Tape } from '../../prepare';
import { TapeGallery } from './TapeGallery';

const excerpt = (text: string, limit: number) => {
  const chars = Array.from(text);
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : text;
};

function Preview({ t }: { t: Tape }) {
  return (
    <template data-holo={t.slug}>
      <h2 id="holo-title" className="holo-title" aria-label={t.title}>{excerpt(t.title, 24)}</h2>
      {t.status === 'in-progress' && <p className="tag-rec">● <span>{ui.inProgress}</span></p>}
      <p className="holo-summary">
        {excerpt(t.summary, 64).match(/.{1,12}/gsu)?.map((part, i) => <Fragment key={i}>{part}<wbr /></Fragment>)}
      </p>
      <ul className="holo-tech">{t.tags.slice(0, 3).map(x => <li key={x}>{excerpt(x, 8)}</li>)}</ul>
    </template>
  );
}

function Playback({ t, base }: { t: Tape; base: string }) {
  return (
    <template data-tv={t.slug}>
      <header className="tv-head">
        <h2 id="tv-heading">{t.title}</h2>
        {t.status === 'in-progress' && <p className="tag-rec">● <span>{ui.inProgress}</span></p>}
      </header>
      <p className="tv-summary"><span>{t.summary}</span></p>
      <TapeGallery gallery={t.gallery} />
      <div className="tv-desc">{t.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
      <dl className="tv-meta">
        <dt><span>{ui.role}</span></dt><dd><span>{t.role}</span></dd>
        <dt><span>{ui.date}</span></dt><dd>{t.date.replace('/', ' – ')}</dd>
        <dt><span>{ui.tech}</span></dt><dd><ul className="tv-tech">{t.tags.map(x => <li key={x}>{x}</li>)}</ul></dd>
      </dl>
      <nav className="tv-links">
        <a href={base + 'work/projects/' + t.slug + '/'} data-read="">► 阅读全文</a>
      </nav>
    </template>
  );
}

function BoardCards({ me, base }: Pick<RoomData, 'me' | 'base'>) {
  return (
    <>
      <template data-board-content="photo">
        <div className="polaroid big">
          <span className="polaroid-img"><img {...imageProps(me.photo, 400)} alt={me.name} loading="lazy" decoding="async" /></span>
          <span className="polaroid-cap">{me.name}</span>
        </div>
      </template>
      <template data-board-content="about">
        <article className="index-card big"><h2><span>{ui.about}</span></h2><p><span>{me.about}</span></p></article>
      </template>
      <template data-board-content="contact">
        <article className="biz-card big">
          <h2><span>{ui.contact}</span></h2>
          <ul>
            <li><a href={base}>首页</a></li>
            <li><a href={base + 'academic/'}>学术</a></li>
            <li><a href={base + 'life/'}>生活</a></li>
            <li><a href={base + 'share/'}>分享</a></li>
            <li><a href={base + 'work/projects/'}>工作方法</a></li>
          </ul>
        </article>
      </template>
      <template data-board-content="todo">
        <article className="todo-note big">
          <h2><span>{ui.todo}</span></h2>
          <ul>
            {me.plans.map((x, i) => (
              <li key={i} className={x.done ? 'done' : ''}><span aria-hidden="true">{x.done ? '☑' : '☐'}</span> <span>{x.title}</span></li>
            ))}
          </ul>
        </article>
      </template>
    </>
  );
}

function Certificate({ t }: { t: Tape }) {
  return (
    <template data-drawer-item={t.slug}>
      <article className="cert-big big">
        <h2><span>{t.title}</span></h2>
        <p className="cert-meta"><span>{t.gallery[0].alt}</span></p>
        <p className="cert-meta"><span>{t.tags[0]}</span> · {formatPeriod(t.date)}</p>
        <img {...imageProps(t.gallery[0], [600, 1200])} alt={t.title} sizes="(max-width: 700px) 92vw, 560px" loading="lazy" decoding="async" />
      </article>
    </template>
  );
}

// Native <template> contents live in an inert DocumentFragment. Prepare them at
// build time and let the original scene controller clone them on the exact frame
// specified by its timelines. React escapes each individual piece of CMS text.
export function renderTemplates({ me, tapes, base }: RoomData) {
  const sorted = [...tapes].sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  return renderToStaticMarkup(
    <>
      {sorted.map(t => <Preview key={t.slug} t={t} />)}
      {sorted.map(t => <Playback key={t.slug} t={t} base={base} />)}
      <BoardCards me={me} base={base} />
      {tapes.slice(0, 6).map(t => <Certificate key={t.slug} t={t} />)}
    </>
  );
}
