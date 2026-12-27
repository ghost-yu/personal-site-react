import { ui } from '../../i18n/ui';

export default function TvScreen() {
  return (
    <div id="tv-view" className="overlay crt" hidden role="dialog" aria-modal="true" aria-labelledby="tv-heading">
      <div className="crt-bezel">
        <div className="crt-screen">
          <div id="tv-body" className="crt-scroll" tabIndex={0}></div>
          <div id="photo-zoom" hidden role="dialog" aria-modal="true" aria-label="照片">
            <img alt="" />
            <button className="slide-step" type="button" data-zoom-step="-1" aria-label="上一张">◄</button>
            <button className="slide-step" type="button" data-zoom-step="1" aria-label="下一张">►</button>
            <button className="slide-step" type="button" data-zoom-close="" aria-label="关闭照片">✕</button>
          </div>
          <div className="crt-lines" aria-hidden="true"></div>
          <div className="crt-static" aria-hidden="true"></div>
        </div>
        <div className="crt-panel">
          <button id="tv-close" className="knob" type="button"><span aria-hidden="true">✕</span><span className="knob-label"><span>{ui.close}</span></span></button>
          <button id="tv-lang" className="knob" type="button" aria-label="在海边阅读项目全文"><span aria-hidden="true">◐</span><span className="knob-label">全文</span></button>
          <div className="crt-grille" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  );
}
