import { ui } from '../../i18n/ui';
import { me as p } from '../../data';
import { imageProps } from '../../photo';
import { url } from '../../../../lib/site';

export default function BoardView() {
  return (
    <>
      <div id="board-view" className="overlay" hidden role="dialog" aria-modal="true" aria-label="公告板">
        <div className="cork">
          <button className="paper polaroid" data-board-item="photo" type="button">
            <span className="polaroid-img">{p.photo ? <img {...imageProps(p.photo, 240)} alt={p.name} loading="lazy" decoding="async" /> : <span className="polaroid-empty">?</span>}</span>
            <span className="polaroid-cap">{p.name}</span>
          </button>
          <button className="paper index-card" data-board-item="about" type="button">
            <strong><span>{ui.about}</span></strong>
            <span className="clamp"><span>{p.about}</span></span>
          </button>
          <button className="paper biz-card" data-board-item="contact" type="button">
            <strong><span>{ui.contact}</span></strong>
            <span>首页 · 学术</span>
            <span>生活 · 分享</span>
            <span>工作方法</span>
          </button>
          {p.plans && (
            <button className="paper todo-note" data-board-item="todo" type="button">
              <strong><span>{ui.todo}</span></strong>
              <ul>{p.plans.slice(0, 3).map((x, i) => <li key={i} className={x.done ? 'done' : ''}><span>{x.title}</span></li>)}</ul>
            </button>
          )}
          <a className="paper cv-paper" href={url('/academic/cv/')}><strong><span>{ui.cv}</span></strong></a>
          <button id="board-close" className="paper-x" type="button"><span aria-hidden="true">✕</span><span className="sr"><span>{ui.close}</span></span></button>
        </div>
      </div>

      <div id="board-item-view" className="overlay" hidden role="dialog" aria-modal="true">
        <div id="board-item-body" className="paper-big"></div>
        <button id="board-item-close" className="paper-x" type="button"><span aria-hidden="true">✕</span><span className="sr"><span>{ui.close}</span></span></button>
      </div>
    </>
  );
}
