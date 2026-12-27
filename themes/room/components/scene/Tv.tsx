// Old CRT on a wooden dresser. Local coordinates: dresser 300×180 at y 210–390,
// TV 260×210 above it, antennas reach y≈-75. `#tv-screen` is the zoom target.
import { ui } from '../../i18n/ui';
import { me } from '../../data';
const headline = me.headline ?? ui.tvRole;
const ink = '#5b412e';
const drawers = [
  { id: 'certificates', y: 234, grain: 'M30 248 Q 80 244 120 252', tilt: -4, label: ui.certificates, tag: ui.certificatesTag },
  { id: 'internships', y: 300, grain: 'M190 318 Q 230 312 262 320', tilt: 3, label: ui.internships, tag: ui.internshipsTag },
];

export default function Tv() {
  return (
    <g id="tv">
      {/* dresser: both drawers are buttons (top = certificates, bottom = internships logbook) */}
      <g id="dresser">
        <rect x="0" y="206" width="300" height="16" rx="4" fill="#9c6a45" stroke={ink} strokeWidth="3" />
        <rect x="8" y="220" width="284" height="150" fill="#8a5a3b" stroke={ink} strokeWidth="3" />
        {drawers.map((d) => (
          <g key={d.id} id={`drawer-${d.id}`} className="drawer" data-drawer={d.id} role="button" tabIndex={0} aria-label={d.label}>
            <g className="drawer-front">
              <rect x="22" y={d.y} width="256" height="56" rx="4" fill="#9c6a45" stroke={ink} strokeWidth="2.5" />
              <path d={d.grain} stroke="#b07d55" strokeWidth="2" fill="none" />
              <rect x="132" y={d.y + 22} width="36" height="9" rx="4.5" fill="#d8b06a" stroke={ink} strokeWidth="2" />
              {/* a paper tag tied to the handle */}
              <path d={`M166 ${d.y + 27} Q 174 ${d.y + 34} 180 ${d.y + 33}`} stroke="#6b4f3a" strokeWidth="1.2" fill="none" />
              <g transform={`translate(198 ${d.y + 34}) scale(1.55) rotate(${d.tilt}) translate(-198 ${-d.y - 34})`}>
                <rect x="180" y={d.y + 25} width="64" height="18" rx="1.5" fill="#f6ecd2" stroke="#b9a37a" strokeWidth="1" />
                <circle cx="184.5" cy={d.y + 34} r="1.6" fill="#b9a37a" />
                <g fontFamily="Caveat, cursive" fontSize="14" fontWeight="700" fill="#5b412e" textAnchor="middle">
                  <text x="215" y={d.y + 39}>{d.tag}</text>
                </g>
              </g>
            </g>
          </g>
        ))}
        <path d="M20 370 L14 392 M280 370 L286 392" stroke={ink} strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* antennas */}
      <g stroke="#4a4a4a" strokeWidth="3.5" strokeLinecap="round">
        <line x1="140" y1="6" x2="92" y2="-66" />
        <line x1="160" y1="6" x2="200" y2="-72" />
      </g>
      <circle cx="92" cy="-68" r="5" fill="#c9b37e" stroke={ink} strokeWidth="2" />
      <circle cx="200" cy="-74" r="5" fill="#c9b37e" stroke={ink} strokeWidth="2" />
      <ellipse cx="150" cy="8" rx="26" ry="9" fill="#5b4433" stroke={ink} strokeWidth="2.5" />

      {/* cabinet */}
      <rect x="20" y="4" width="260" height="206" rx="22" fill="#6e4a32" stroke={ink} strokeWidth="3.5" />
      <path d="M34 14 Q 34 12 44 12 H160" stroke="#916447" strokeWidth="4" strokeLinecap="round" fill="none" />
      <rect x="34" y="20" width="186" height="174" rx="22" fill="#3a2a20" />

      {/* screen */}
      <g id="tv-screen-wrap">
        <rect id="tv-screen" x="42" y="28" width="170" height="158" rx="20" fill="#1f2b2b" />
        <rect id="tv-glow" x="42" y="28" width="170" height="158" rx="20" fill="url(#tv-glow-grad)" />
        <g id="tv-static" opacity="0">
          <rect x="42" y="28" width="170" height="158" rx="20" fill="url(#static-noise)" />
        </g>
        <g id="tv-text" fontFamily="VT323, monospace" fill="#9fe8c9" textAnchor="middle">
          <text id="tv-boot" x="127" y="98" fontSize="18" opacity="0">{ui.bootLine}</text>
          <g id="tv-idle">
            <text x="127" y="76" fontSize="26" textLength={[...me.name].length > 5 ? 140 : undefined} lengthAdjust="spacingAndGlyphs">{me.name}</text>
            <text x="127" y="110" fontSize="18" textLength={[...headline].length > 7 ? 140 : undefined} lengthAdjust="spacingAndGlyphs">{headline}</text>
          </g>
          <g id="tv-insert">
            <text x="127" y="151" fontSize="20">{ui.insertCassette}</text>
          </g>
          <text id="tv-title" x="127" y="112" fontSize="22" opacity="0"></text>
        </g>
        <path d="M56 40 Q 58 34 70 34 H112" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" opacity="0.12" fill="none" />
      </g>

      {/* the console's cable plugs into a jack on the cabinet side */}
      <g>
        <rect x="15" y="139" width="6" height="22" rx="2" fill="#c9b37e" stroke="#5b412e" strokeWidth="2" />
        <rect x="6" y="144" width="14" height="12" rx="2.5" fill="#3a3a3a" stroke="#1f1f1f" strokeWidth="1.5" />
        <path d="M9 147 H17" stroke="#777" strokeWidth="1.2" strokeLinecap="round" />
      </g>

      {/* side panel */}
      <circle cx="250" cy="52" r="13" fill="#d6b48a" stroke={ink} strokeWidth="2.5" />
      <path d="M250 42 V50" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="250" cy="90" r="13" fill="#d6b48a" stroke={ink} strokeWidth="2.5" />
      <path d="M258 84 L252 89" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <g stroke="#3a2a20" strokeWidth="3" strokeLinecap="round">
        <line x1="238" y1="124" x2="262" y2="124" />
        <line x1="238" y1="134" x2="262" y2="134" />
        <line x1="238" y1="144" x2="262" y2="144" />
        <line x1="238" y1="154" x2="262" y2="154" />
        <line x1="238" y1="164" x2="262" y2="164" />
      </g>
      <circle id="tv-led" cx="250" cy="184" r="3.5" fill="#e2574c" />
    </g>
  );
}
