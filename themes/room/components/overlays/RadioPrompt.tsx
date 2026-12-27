import { ui } from '../../i18n/ui';

export default function RadioPrompt() {
  return (
    <div id="radio-bubble" className="speech" role="dialog" aria-labelledby="radio-q" hidden>
      <p id="radio-q"><span>{ui.musicPrompt}</span></p>
      <div className="speech-actions">
        <button id="radio-yes" type="button"><span>{ui.yes}</span></button>
        <button id="radio-no" type="button"><span>{ui.no}</span></button>
      </div>
    </div>
  );
}
