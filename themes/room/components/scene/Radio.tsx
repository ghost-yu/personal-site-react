// Tabletop radio, 140×96 local (antenna reaches y≈-46). Toggles music (Task 7).
const ink = '#5b412e';

export default function Radio() {
  return (
    <g id="radio" role="button" tabIndex={0} aria-label="收音机" data-on="false">
      <line x1="112" y1="6" x2="150" y2="-44" stroke="#5a5a5a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="150" cy="-45" r="3.5" fill="#c9b37e" />
      <rect x="0" y="0" width="140" height="92" rx="14" fill="#b4703f" stroke={ink} strokeWidth="3" />
      <path d="M10 8 Q 12 6 22 6 H80" stroke="#cf8c58" strokeWidth="3" strokeLinecap="round" fill="none" />
      <rect x="12" y="14" width="68" height="64" rx="8" fill="#ead7ad" stroke={ink} strokeWidth="2.5" />
      <rect x="12" y="14" width="68" height="64" rx="8" fill="url(#weave)" />
      <rect x="88" y="16" width="40" height="22" rx="4" fill="#f6e9c3" stroke={ink} strokeWidth="2" />
      <g stroke="#8a6a4a" strokeWidth="1.2"><line x1="94" y1="22" x2="94" y2="32" /><line x1="102" y1="22" x2="102" y2="32" /><line x1="110" y1="22" x2="110" y2="32" /><line x1="118" y1="22" x2="118" y2="32" /></g>
      <line id="radio-needle" x1="104" y1="18" x2="104" y2="36" stroke="#e2574c" strokeWidth="2" />
      <circle cx="98" cy="60" r="9" fill="#e9c98f" stroke={ink} strokeWidth="2.3" />
      <circle cx="120" cy="60" r="9" fill="#e9c98f" stroke={ink} strokeWidth="2.3" />
      <circle id="radio-led" cx="109" cy="82" r="3" fill="#5a3a26" />
      <g id="radio-notes" opacity="0" fontFamily="VT323, monospace" fontSize="22" fill="#5b412e">
        <text x="30" y="-8">♪</text><text x="60" y="-22">♫</text>
      </g>
    </g>
  );
}
