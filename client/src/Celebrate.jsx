import { createPortal } from "react-dom";

const route = "M -80 480 C 200 520, 420 380, 360 250 C 310 140, 200 250, 320 330 C 480 430, 700 260, 1100 60";

const css = `
.pub { position: fixed; inset: 0; z-index: 50; pointer-events: none; animation: pubOut .8s 4s forwards; }
.pub svg { width: 100%; height: 100%; filter: drop-shadow(0 0 8px #facc15); }
.trail { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw-trail 2.6s linear forwards; }
.seal { transform-box: fill-box; transform-origin: center; animation: stamp .6s 2.3s cubic-bezier(.2,1.4,.4,1) both; }
.ring { transform-box: fill-box; transform-origin: center; animation: ring 1.1s 2.6s ease-out both; }
@keyframes draw-trail { to { stroke-dashoffset: 0; } }
@keyframes stamp { from { opacity: 0; transform: scale(2.4) rotate(-30deg); } to { opacity: 1; transform: rotate(-8deg); } }
@keyframes ring { from { opacity: 1; } to { opacity: 0; transform: scale(2.2); } }
@keyframes pubOut { to { opacity: 0; visibility: hidden; } }
@media (prefers-reduced-motion: reduce) { .pub { display: none; } }
`;

export default function Celebrate() {
  return createPortal(
    <div className="pub" aria-hidden="true">
      <style>{css}</style>
      <svg viewBox="0 0 1000 600">
        <path className="trail" d={route} pathLength="1" fill="none" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
        <g>
          <path d="M40 0 L-30 -24 L-14 0 Z" fill="#fde68a" />
          <path d="M40 0 L-30 24 L-14 0 Z" fill="#eab308" />
          <animateMotion dur="2.6s" rotate="auto" fill="freeze" path={route} />
        </g>
        <circle className="ring" cx="500" cy="300" r="90" fill="none" stroke="#facc15" strokeWidth="3" />
        <g className="seal">
          <circle cx="500" cy="300" r="92" fill="#0d1430" stroke="#facc15" strokeWidth="6" />
          <circle cx="500" cy="300" r="78" fill="none" stroke="#facc15" strokeDasharray="4 6" />
          <text x="500" y="290" textAnchor="middle" fill="#facc15" fontSize="44">✓</text>
          <text x="500" y="325" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="700" letterSpacing="3">PUBLISHED</text>
        </g>
      </svg>
    </div>,
    document.body
  );
}
