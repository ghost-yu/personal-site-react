// Wooden crate under the radio's table, 124×58 local, holding the tapes marked `boxed` upright.
// It opens like a dresser drawer (DrawerView, panel "tapes"), so any number of tapes fits the room.
import { ui } from '../../i18n/ui';
interface Props { tapes: { title: string; color: string }[] }

export default function TapeBox({ tapes }: Props) {
  const ink = '#5b412e';
  const SPINES = 8; // what fits in view; the overlay lists every tape
  const spines = tapes.slice(0, SPINES);
  const left = (124 - spines.length * 13) / 2;
  return (
    <g id="drawer-tapes" className="drawer" data-drawer="tapes" role="button" tabIndex={0} aria-label={ui.moreTapes}>
      <g className="drawer-front">
        <rect x="0" y="16" width="124" height="42" rx="3" fill="#6e4730" stroke={ink} strokeWidth="2.5" />
        {spines.map((t, i) => (
          <g key={i} transform={`rotate(${[-3, 2, -1, 3][i % 4]} ${left + 6 + i * 13} 30)`}>
            <rect x={left + 1 + i * 13} y={i % 2 ? 1 : 4} width="11" height="36" rx="1.5" fill={t.color} stroke={ink} strokeWidth="1.6" />
            <rect x={left + 3 + i * 13} y={i % 2 ? 6 : 9} width="7" height="12" rx="1" fill="#f6ead2" opacity="0.85" />
          </g>
        ))}
        <rect x="0" y="26" width="124" height="32" rx="3" fill="#a9744a" stroke={ink} strokeWidth="2.5" />
        <path d="M4 42 H120" stroke={ink} strokeWidth="1.4" opacity="0.6" />
        <path d="M10 33 Q 40 30 66 34 M70 50 Q 96 47 116 51" stroke="#c08a5c" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <g transform="rotate(-2 62 43)">
          <rect x="27" y="33" width="70" height="19" rx="1.5" fill="#f6ecd2" stroke="#b9a37a" strokeWidth="1" />
          <g fontFamily="Caveat, cursive" fontSize="14" fill="#5b412e" textAnchor="middle">
            <text x="62" y="47">{ui.moreTapesTag}</text>
          </g>
        </g>
      </g>
    </g>
  );
}
