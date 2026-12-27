// Cork board, 360×250 local. Each pinned paper is a `.board-item[data-item]`.
import { ui } from '../../i18n/ui';
const ink = '#5b412e';
import { me } from '../../data';
const pin = (x: number, y: number, c: string) => ({ x, y, c });
const pins = [pin(75, 30, '#e2574c'), pin(205, 30, '#3a86c8'), pin(210, 146, '#7fb069'), pin(316, 124, '#f2c14e'), ...(me.plans ? [pin(80, 160, '#3a86c8')] : [])];

export default function Corkboard() {
  return (
    <g id="corkboard" role="button" tabIndex={0} aria-label="公告板，站内导航、个人介绍与简历">
      <rect x="0" y="0" width="360" height="250" rx="8" fill="#7a4e2d" stroke={ink} strokeWidth="3" />
      <rect x="12" y="12" width="336" height="226" rx="3" fill="#c99a63" />
      <rect x="12" y="12" width="336" height="226" rx="3" fill="url(#cork)" />

      {/* from across the room the photo is a small drawn portrait in a wooden frame; the real photo shows when the board is opened */}
      <g className="board-item" data-item="photo" transform="rotate(-5 76 86)">
        <rect x="30" y="30" width="92" height="110" rx="3" fill="#8a5a3b" stroke={ink} strokeWidth="2.5" />
        <rect x="37" y="37" width="78" height="96" fill="#f3ead6" stroke="#6e4a30" strokeWidth="1.5" />
        <rect x="43" y="43" width="66" height="84" fill="#cfe1dc" />
        <g stroke={ink} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
          {/* denim jacket with a fleece collar */}
          <path d="M45 127 Q 47 106 64 101 L 88 101 Q 105 106 107 127 Z" fill="#4f6f95" />
          <path d="M64 101 L 76 114 L 88 101 L 84 99 L 76 107 L 68 99 Z" fill="#c9a77a" />
          {/* neck and head */}
          <path d="M70 92 L 70 101 L 82 101 L 82 92" fill="#e5b894" />
          <ellipse cx="76" cy="80" rx="13" ry="15" fill="#efc6a2" />
          {/* short dark hair */}
          <path d="M63 78 Q 62 62 76 61 Q 91 61 89 78 Q 86 69 77 69 Q 68 69 63 78 Z" fill="#3b2a20" />
          <circle cx="63.5" cy="82" r="2.6" fill="#efc6a2" />
          <circle cx="88.5" cy="82" r="2.6" fill="#efc6a2" />
        </g>
        <g fill={ink}>
          <circle cx="71" cy="80" r="1.4" />
          <circle cx="81" cy="80" r="1.4" />
        </g>
        <path d="M70.5 87.5 Q 76 85.5 81.5 87.5" stroke="#3b2a20" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M71.5 90.5 Q 76 93.5 80.5 90.5" stroke={ink} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      </g>

      <g className="board-item" data-item="about" transform="rotate(2 205 70)">
        <rect x="138" y="30" width="136" height="88" fill="#fbf3cf" stroke="#e1d6a8" strokeWidth="1.5" />
        <line x1="138" y1="52" x2="274" y2="52" stroke="#e2574c" strokeWidth="1.5" />
        <g stroke="#9fc1d9" strokeWidth="1"><line x1="138" y1="68" x2="274" y2="68" /><line x1="138" y1="84" x2="274" y2="84" /><line x1="138" y1="100" x2="274" y2="100" /></g>
        <text x="148" y="47" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="16" fill="#5b412e">
          <tspan>{ui.about}</tspan>
        </text>
        <path d="M148 64 Q 190 61 240 64 M148 80 Q 200 77 258 80 M148 96 Q 180 94 214 96" stroke="#6b5a4a" strokeWidth="2" fill="none" strokeLinecap="round" />
      </g>

      <g className="board-item" data-item="contact" transform="rotate(-3 210 182)">
        <rect x="148" y="146" width="126" height="72" rx="2" fill="#d9eefc" stroke="#b5d3e8" strokeWidth="1.5" />
        <text x="158" y="166" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="16" fill="#5b412e">
          <tspan>{ui.contact}</tspan>
        </text>
        <g fill="#5b412e" fontFamily="'Courier Prime', monospace" fontSize="14">
          <text x="158" y="184">首页 · 学术</text>
          <text x="158" y="198">生活 · 分享</text>
          <text x="158" y="212">工作方法</text>
        </g>
      </g>

      {me.plans && (
        <g className="board-item" data-item="todo" transform="rotate(3 80 192)">
          <rect x="34" y="158" width="94" height="66" fill="#fff3a8" stroke="#e6d27a" strokeWidth="1.5" />
          <text x="44" y="178" fontFamily="'Courier Prime', monospace" fontWeight="700" fontSize="15" fill="#5b412e">
            <tspan>{ui.todo}</tspan>
          </text>
          <g stroke="#6b5a4a" strokeWidth="1.5" fill="none">
            <rect x="44" y="186" width="7" height="7" /><path d="M45 189 l2 3 l4 -6" strokeLinecap="round" />
            <rect x="44" y="198" width="7" height="7" /><rect x="44" y="210" width="7" height="7" />
            <path d="M56 190 H112 M56 202 H106 M56 214 H114" strokeLinecap="round" />
          </g>
        </g>
      )}

      <g className="board-item" data-item="cv" transform="rotate(6 316 166)">
        <path d="M284 122 H334 L350 138 V210 H284 Z" fill="#fffdf6" stroke="#d9d2c0" strokeWidth="1.5" />
        <path d="M334 122 V138 H350" fill="#ece5d3" stroke="#d9d2c0" strokeWidth="1.5" />
        <text x="317" y="164" fontFamily="'Press Start 2P', monospace" fontSize="14" fill="#5b412e" textAnchor="middle">{ui.cv}</text>
        <path d="M294 178 H340 M294 188 H334 M294 198 H338" stroke="#b9b2a2" strokeWidth="2" strokeLinecap="round" />
      </g>

      {pins.map((p) => (
        <g key={p.x}>
          <circle cx={p.x + 1.5} cy={p.y + 2} r="6" fill="#000" opacity="0.18" />
          <circle cx={p.x} cy={p.y} r="6" fill={p.c} stroke={ink} strokeWidth="1.5" />
          <circle cx={p.x - 2} cy={p.y - 2} r="1.8" fill="#fff" opacity="0.7" />
        </g>
      ))}
    </g>
  );
}
