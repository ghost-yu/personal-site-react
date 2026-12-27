// Reuse the original 104×56 wall plate for the home link beside the view switch.
const ink = '#5b412e';
import { base, url } from '../../../../lib/site';

export default function LangSwitch() {
  return (
    <>
      <a id="lang-switch" href={url('/work/sea/')} aria-label="切换到海边手记">
        <g id="wall-plate">
          <rect x="0" y="0" width="104" height="56" rx="10" fill="#f4e6c8" stroke={ink} strokeWidth="3" />
          <circle cx="10" cy="28" r="2.5" fill="#b9a27c" /><circle cx="94" cy="28" r="2.5" fill="#b9a27c" />
        </g>
        <g transform="translate(0 6)">
          <rect x="22" y="16" width="60" height="24" rx="12" fill="#5a4030" />
          <g id="lang-lever"><rect x="24" y="18" width="28" height="20" rx="10" fill="#e9c98f" stroke={ink} strokeWidth="2" /></g>
        </g>
        <g fontFamily="'Press Start 2P', monospace" fontSize="14" fill={ink} textAnchor="middle">
          <text x="33" y="17">房间</text>
          <text x="71" y="17">海边</text>
        </g>
      </a>
      <g transform="translate(-114 0)">
        <a id="room-home" href={base} aria-label="返回首页">
          <use href="#wall-plate" />
          <text x="52" y="34" fontFamily="'Press Start 2P', monospace" fontSize="18" fill={ink} textAnchor="middle">回首页</text>
        </a>
      </g>
    </>
  );
}
