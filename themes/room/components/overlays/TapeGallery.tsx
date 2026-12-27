import React from 'react';
import { ui } from '../../i18n/ui';
import { isPhoneSet } from '../../lib/gallery';
import type { Tape } from '../../prepare';
import { imageProps, fullImage } from '../../photo';

export function TapeGallery({ gallery }: Pick<Tape, 'gallery'>) {
  if (isPhoneSet(gallery)) {
    return (
      <div className="tv-gallery phones" data-gallery="">
        {gallery.map((g, i) => (
          <button key={i} className="phone" type="button" data-shot="" data-full={fullImage(g)}>
            <span className="phone-glass">
              <img {...imageProps(g, [320, 600])} alt={g.alt} sizes="260px" loading="lazy" decoding="async" />
            </span>
          </button>
        ))}
      </div>
    );
  }
  const multiple = gallery.length > 1;
  return (
    <div className="tv-gallery slides" data-gallery="">
      <div className="slide-stage">
        <div className="slide-track" data-track="">
          {gallery.map((g, i) => (
            <button key={i} className="slide" type="button" data-shot="" data-full={fullImage(g)}>
              <img {...imageProps(g, [640, 1280])} alt={g.alt} sizes="(max-width: 700px) 90vw, 860px" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
        <div className="slide-static" aria-hidden="true" />
      </div>
      <div className="slide-bar">
        {multiple && <button className="slide-step" type="button" data-step="-1" aria-label="上一张">◄</button>}
        <div className="slide-captions">
          {gallery.map((g, i) => (
            <p key={i} data-caption="" hidden={i > 0}>
              {multiple && <span className="slide-count"><span>{ui.frame}</span> {i + 1}/{gallery.length}</span>} <span>{g.alt}</span>
            </p>
          ))}
        </div>
        {multiple && <button className="slide-step" type="button" data-step="1" aria-label="下一张">►</button>}
      </div>
      {multiple && (
        <div className="film" aria-hidden="true">
          {gallery.map((g, i) => (
            <button key={i} className="film-frame" type="button" tabIndex={-1} data-go={i} data-on={String(i === 0)}>
              <img {...imageProps(g, 160)} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
