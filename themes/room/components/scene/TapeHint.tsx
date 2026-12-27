// First-visit nudge towards the tapes; hidden for good once a tape has been opened (main.ts).
import { ui } from '../../i18n/ui';
const ink = '#5b412e';

export default function TapeHint() {
  return (
    <g id="tape-hint" aria-hidden="true">
      <g className="hint-bob">
        <text x="0" y="0" textAnchor="middle" fontFamily="Courier Prime, monospace" fontWeight="700" fontSize="26" fill={ink} transform="rotate(-6)">
          <tspan>{ui.pickTape}</tspan>
        </text>
        <path data-for="desktop" d="M88 -6 C 118 -14, 140 -2, 150 18 M138 10 L150 18 L156 4" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path data-for="mobile" d="M10 14 C 4 40, 10 62, 26 76 M12 68 L26 76 L28 60" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}
