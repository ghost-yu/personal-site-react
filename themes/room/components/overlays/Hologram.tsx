import { ui } from '../../i18n/ui';

export default function Hologram() {
  return (
    <div id="holo-backdrop" className="overlay" hidden>
      <section id="hologram" role="dialog" aria-modal="true" aria-labelledby="holo-title">
        <div className="holo-beam" aria-hidden="true"></div>
        <button id="holo-close" className="holo-x" type="button"><span aria-hidden="true">✕</span><span className="sr"><span>{ui.close}</span></span></button>
        <div id="holo-body"></div>
        <button id="holo-play" className="holo-play" type="button"><span>{ui.play}</span></button>
      </section>
    </div>
  );
}
