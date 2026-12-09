import React from 'react';
import type { ConversationFlowContent, PresentationSlidePair } from '../../types/book';

/**
 * Pure black-and-white technical textbook vector diagrams for the 15-page Unit blueprint.
 * STRICT REQUIREMENT: ZERO inline style="" attributes anywhere in these components.
 */

export const OpenerTileIcon: React.FC<{ index: number; label: string }> = ({ index, label }) => {
  const icons: React.ReactNode[] = [
    // 0: Fire
    <g key="fire">
      <path d="M24 37 C16 37 13 31 15 24 C17 19 21 17 22 10 C27 14 29 19 28 23 C30 21 31 18 32 16 C36 21 37 31 32 35 C30 37 27 37 24 37 Z" fill="#e5e5e5" stroke="#000" strokeWidth="1.4" />
      <path d="M24 36 C21 36 19 32 21 28 C23 25 25 23 25 20 C28 24 29 31 26 35 Z" fill="#fff" stroke="#000" strokeWidth="1.1" />
      <line x1="12" y1="40" x2="36" y2="37" stroke="#000" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="12" y1="37" x2="36" y2="40" stroke="#000" strokeWidth="2.2" strokeLinecap="round" />
    </g>,
    // 1: Stone Wheel
    <g key="wheel">
      <circle cx="24" cy="25" r="14" fill="#e5e5e5" stroke="#000" strokeWidth="1.5" />
      <circle cx="24" cy="25" r="4.5" fill="#fff" stroke="#000" strokeWidth="1.4" />
      <line x1="15" y1="15" x2="20" y2="21" stroke="#000" strokeWidth="1" />
      <line x1="28" y1="29" x2="33" y2="35" stroke="#000" strokeWidth="1" />
    </g>,
    // 2: Printing Press
    <g key="press">
      <rect x="13" y="10" width="22" height="4" fill="#d9d9d9" stroke="#000" strokeWidth="1.3" />
      <line x1="16" y1="14" x2="16" y2="39" stroke="#000" strokeWidth="2" />
      <line x1="32" y1="14" x2="32" y2="39" stroke="#000" strokeWidth="2" />
      <line x1="24" y1="14" x2="24" y2="25" stroke="#000" strokeWidth="2" />
      <rect x="18" y="25" width="12" height="4" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <rect x="12" y="31" width="24" height="4" fill="#e5e5e5" stroke="#000" strokeWidth="1.2" />
      <line x1="24" y1="20" x2="36" y2="20" stroke="#000" strokeWidth="1.6" />
    </g>,
    // 3: Telescope
    <g key="telescope">
      <polygon points="11,22 36,12 38,17 13,26" fill="#e5e5e5" stroke="#000" strokeWidth="1.4" />
      <line x1="24" y1="22" x2="15" y2="40" stroke="#000" strokeWidth="1.5" />
      <line x1="24" y1="22" x2="24" y2="40" stroke="#000" strokeWidth="1.5" />
      <line x1="24" y1="22" x2="33" y2="40" stroke="#000" strokeWidth="1.5" />
    </g>,
    // 4: Calculus Board
    <g key="calc">
      <rect x="9" y="10" width="30" height="22" fill="#222" stroke="#000" strokeWidth="1.4" />
      <text x="24" y="19" textAnchor="middle" fill="#fff" fontSize="6.5" fontFamily="serif">∫ f(x) dx</text>
      <text x="24" y="28" textAnchor="middle" fill="#fff" fontSize="6" fontFamily="serif">dy / dx = eˣ</text>
      <line x1="15" y1="32" x2="12" y2="40" stroke="#000" strokeWidth="1.6" />
      <line x1="33" y1="32" x2="36" y2="40" stroke="#000" strokeWidth="1.6" />
    </g>,
    // 5: Steam Engine
    <g key="steam">
      <rect x="10" y="21" width="17" height="10" fill="#d9d9d9" stroke="#000" strokeWidth="1.3" />
      <rect x="27" y="15" width="11" height="16" fill="#e5e5e5" stroke="#000" strokeWidth="1.3" />
      <rect x="13" y="13" width="4" height="8" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <circle cx="15" cy="34" r="4" fill="#fff" stroke="#000" strokeWidth="1.4" />
      <circle cx="24" cy="34" r="4" fill="#fff" stroke="#000" strokeWidth="1.4" />
      <circle cx="33" cy="34" r="4" fill="#fff" stroke="#000" strokeWidth="1.4" />
    </g>,
    // 6: Light Bulb
    <g key="bulb">
      <path d="M24 11 C18 11 15 16 15 21 C15 25 18 27 19 31 L29 31 C30 27 33 25 33 21 C33 16 30 11 24 11 Z" fill="#fff" stroke="#000" strokeWidth="1.4" />
      <rect x="20" y="31" width="8" height="6" fill="#d9d9d9" stroke="#000" strokeWidth="1.2" />
      <path d="M21 25 L23 20 L25 24 L27 20" fill="none" stroke="#000" strokeWidth="1.1" />
      <line x1="24" y1="6" x2="24" y2="8.5" stroke="#000" strokeWidth="1.1" />
      <line x1="11" y1="19" x2="8.5" y2="19" stroke="#000" strokeWidth="1.1" />
      <line x1="37" y1="19" x2="39.5" y2="19" stroke="#000" strokeWidth="1.1" />
    </g>,
    // 7: Early Car
    <g key="car">
      <rect x="11" y="24" width="26" height="8" rx="1" fill="#d9d9d9" stroke="#000" strokeWidth="1.3" />
      <rect x="20" y="15" width="14" height="9" fill="#fff" stroke="#000" strokeWidth="1.3" />
      <circle cx="16" cy="34" r="4.5" fill="#fff" stroke="#000" strokeWidth="1.5" />
      <circle cx="32" cy="34" r="4.5" fill="#fff" stroke="#000" strokeWidth="1.5" />
    </g>,
    // 8: Biplane
    <g key="biplane">
      <line x1="9" y1="18" x2="39" y2="18" stroke="#000" strokeWidth="2.2" />
      <line x1="12" y1="27" x2="36" y2="27" stroke="#000" strokeWidth="2.2" />
      <line x1="16" y1="18" x2="16" y2="27" stroke="#000" strokeWidth="1.2" />
      <line x1="32" y1="18" x2="32" y2="27" stroke="#000" strokeWidth="1.2" />
      <ellipse cx="24" cy="23" rx="6" ry="3.5" fill="#e5e5e5" stroke="#000" strokeWidth="1.3" />
      <circle cx="24" cy="33" r="2.2" fill="#fff" stroke="#000" strokeWidth="1.2" />
    </g>,
    // 9: Mainframe
    <g key="mainframe">
      <rect x="12" y="10" width="24" height="28" fill="#e5e5e5" stroke="#000" strokeWidth="1.4" />
      <circle cx="19" cy="18" r="4" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <circle cx="29" cy="18" r="4" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <rect x="15" y="25" width="18" height="4" fill="#fff" stroke="#000" strokeWidth="1" />
      <line x1="15" y1="33" x2="33" y2="33" stroke="#000" strokeWidth="1.2" />
    </g>,
    // 10: Space Rocket
    <g key="rocket">
      <path d="M24 9 C29 14 30 22 28 31 L20 31 C18 22 19 14 24 9 Z" fill="#e5e5e5" stroke="#000" strokeWidth="1.4" />
      <circle cx="24" cy="20" r="2.8" fill="#fff" stroke="#000" strokeWidth="1.1" />
      <polygon points="19,27 14,34 20,31" fill="#d9d9d9" stroke="#000" strokeWidth="1.1" />
      <polygon points="29,27 34,34 28,31" fill="#d9d9d9" stroke="#000" strokeWidth="1.1" />
      <path d="M21 31 L24 39 L27 31" fill="#fff" stroke="#000" strokeWidth="1.2" />
    </g>,
    // 11: Robotics / AI
    <g key="robotics">
      <rect x="11" y="34" width="16" height="4" fill="#d9d9d9" stroke="#000" strokeWidth="1.2" />
      <line x1="19" y1="34" x2="15" y2="21" stroke="#000" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="15" y1="21" x2="27" y2="15" stroke="#000" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="15" cy="21" r="2.6" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <rect x="27" y="18" width="10" height="10" fill="#fff" stroke="#000" strokeWidth="1.3" />
      <text x="32" y="25" textAnchor="middle" fill="#000" fontSize="5.5" fontWeight="700">AI</text>
    </g>,
  ];

  return (
    <div className="tb-opener-tile" title={label}>
      <svg viewBox="0 0 48 46" className="tb-opener-tile-svg" role="img" aria-label={label}>
        {icons[index % icons.length]}
      </svg>
    </div>
  );
};

export const OpenerBottomGraphic: React.FC<{ leftLabel: string; rightLabel: string }> = ({
  leftLabel,
  rightLabel,
}) => (
  <svg viewBox="0 0 280 76" className="tb-opener-bottom-svg" role="img" aria-label={`${leftLabel} to ${rightLabel}`}>
    {/* Left: First Tools */}
    <g>
      <path d="M46 10 C56 14 58 28 52 40 L40 40 C35 28 36 14 46 10 Z" fill="#e5e5e5" stroke="#000" strokeWidth="1.2" />
      <path d="M35 42 C36 36 55 36 56 42 L53 56 L38 56 Z" fill="#fff" stroke="#000" strokeWidth="1.2" />
      <text x="46" y="70" textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
        {leftLabel}
      </text>
    </g>
    {/* Arrow */}
    <path d="M96 34 L132 34 L132 29 L146 37 L132 45 L132 40 L96 40 Z" fill="#fff" stroke="#000" strokeWidth="1.2" />
    {/* Right: Balance Scale */}
    <g>
      <line x1="212" y1="12" x2="212" y2="54" stroke="#000" strokeWidth="1.4" />
      <line x1="176" y1="22" x2="248" y2="22" stroke="#000" strokeWidth="1.4" />
      <line x1="176" y1="22" x2="168" y2="42" stroke="#000" strokeWidth="1" />
      <line x1="176" y1="22" x2="184" y2="42" stroke="#000" strokeWidth="1" />
      <path d="M164 42 Q176 50 188 42 Z" fill="#e5e5e5" stroke="#000" strokeWidth="1.1" />
      <line x1="248" y1="22" x2="240" y2="42" stroke="#000" strokeWidth="1" />
      <line x1="248" y1="22" x2="256" y2="42" stroke="#000" strokeWidth="1" />
      <path d="M236 42 Q248 50 260 42 Z" fill="#e5e5e5" stroke="#000" strokeWidth="1.1" />
      <polygon points="198,56 226,56 222,52 202,52" fill="#d9d9d9" stroke="#000" strokeWidth="1.2" />
      <text x="212" y="70" textAnchor="middle" fontSize="6.5" fontWeight="700" fontFamily="sans-serif">
        {rightLabel}
      </text>
    </g>
  </svg>
);

export const ConversationFlowDiagram: React.FC<{
  boxes: ConversationFlowContent['flowBoxes'];
}> = ({ boxes }) => (
  <svg viewBox="0 0 420 148" className="tb-flow-svg" role="img" aria-label="Conversation Flow Plan Diagram">
    {/* Speaker A Badge Top */}
    <rect x="92" y="6" width="24" height="16" rx="3" fill="#c8c8c8" stroke="#000" strokeWidth="1.2" />
    <text x="104" y="18" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="sans-serif">
      {boxes.box1Speaker}
    </text>
    {/* Box 1 */}
    <rect x="16" y="22" width="176" height="40" rx="10" fill="#e9e9e9" stroke="#000" strokeWidth="1.4" />
    <text x="104" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="sans-serif">
      {boxes.box1Text}
    </text>

    {/* Arrow 1 -> 2 */}
    <line x1="192" y1="42" x2="210" y2="42" stroke="#000" strokeWidth="2.5" />
    <polygon points="210,36 220,42 210,48" fill="#000" />

    {/* Speaker B Badge */}
    <rect x="302" y="26" width="24" height="16" rx="3" fill="#c8c8c8" stroke="#000" strokeWidth="1.2" />
    <text x="314" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="sans-serif">
      {boxes.box2Speaker}
    </text>
    {/* Box 2 */}
    <rect x="224" y="42" width="180" height="72" rx="12" fill="#e9e9e9" stroke="#000" strokeWidth="1.4" />
    <text x="314" y="70" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
      {boxes.box2Lines[0] || ''}
    </text>
    <text x="314" y="92" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
      {boxes.box2Lines[1] || ''}
    </text>

    {/* Return Arrow 2 -> 3 */}
    <path d="M314 114 L314 128 L206 128" fill="none" stroke="#000" strokeWidth="2.5" />
    <polygon points="208,122 198,128 208,134" fill="#000" />

    {/* Speaker A Badge Bottom */}
    <rect x="92" y="88" width="24" height="16" rx="3" fill="#c8c8c8" stroke="#000" strokeWidth="1.2" />
    <text x="104" y="100" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="sans-serif">
      {boxes.box3Speaker}
    </text>
    {/* Box 3 */}
    <rect x="16" y="104" width="176" height="40" rx="10" fill="#e9e9e9" stroke="#000" strokeWidth="1.4" />
    <text x="104" y="128" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="sans-serif">
      {boxes.box3Text}
    </text>
  </svg>
);

export const SlideMockupCard: React.FC<{ slide: PresentationSlidePair }> = ({ slide }) => (
  <div className="tb-slide-card">
    <div className="tb-slide-kicker">{slide.slideKicker}</div>
    <div className="tb-slide-title">{slide.slideTitle}</div>
    <div className="tb-slide-body">
      {slide.slideVisualType === 'portrait-overview' && (
        <div className="tb-slide-split">
          <ul className="tb-slide-bullets">
            {slide.slideSummaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <svg viewBox="0 0 64 76" className="tb-slide-mini-svg" aria-hidden="true">
            <rect x="4" y="4" width="56" height="68" fill="#f3f3f3" stroke="#000" strokeWidth="1" />
            <circle cx="32" cy="28" r="13" fill="#d9d9d9" stroke="#000" strokeWidth="1.1" />
            <path d="M14 66 C14 48 50 48 50 66 Z" fill="#222" />
            <text x="32" y="70" textAnchor="middle" fontSize="5" fill="#fff">PORTRAIT</text>
          </svg>
        </div>
      )}

      {slide.slideVisualType === 'mechanism-diagram' && (
        <div className="tb-slide-stack">
          <svg viewBox="0 0 180 54" className="tb-slide-wide-svg" aria-hidden="true">
            <rect x="10" y="10" width="160" height="36" fill="#fff" stroke="#000" strokeWidth="0.9" />
            <line x1="22" y1="22" x2="145" y2="22" stroke="#000" strokeWidth="1.2" />
            <rect x="52" y="15" width="8" height="16" fill="#d9d9d9" stroke="#000" strokeWidth="1" />
            <rect x="86" y="15" width="8" height="16" fill="#d9d9d9" stroke="#000" strokeWidth="1" />
            <line x1="22" y1="36" x2="130" y2="36" stroke="#000" strokeWidth="1.6" />
            <circle cx="150" cy="28" r="8" fill="#e5e5e5" stroke="#000" strokeWidth="1.2" />
            <text x="150" y="30" textAnchor="middle" fontSize="5.5" fontWeight="700">STOP</text>
          </svg>
          <ul className="tb-slide-bullets tb-slide-bullets--compact">
            {slide.slideSummaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      )}

      {slide.slideVisualType === 'bar-chart-impact' && (
        <div className="tb-slide-stack">
          <svg viewBox="0 0 180 48" className="tb-slide-wide-svg" aria-hidden="true">
            <text x="8" y="12" fontSize="5.5" fontFamily="sans-serif">1890s Hand Loom (1)</text>
            <rect x="8" y="14" width="12" height="5" fill="#999" />
            <text x="8" y="26" fontSize="5.5" fontFamily="sans-serif">Early Power Loom (3–4)</text>
            <rect x="8" y="28" width="28" height="5" fill="#666" />
            <text x="8" y="40" fontSize="5.5" fontWeight="700" fontFamily="sans-serif">Type G Automatic Loom (30–50)</text>
            <rect x="8" y="42" width="156" height="5" fill="#000" />
          </svg>
          <ul className="tb-slide-bullets tb-slide-bullets--compact">
            {slide.slideSummaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
        </div>
      )}

      {slide.slideVisualType === 'summary-takeaways' && (
        <div className="tb-slide-stack">
          <ul className="tb-slide-bullets">
            {slide.slideSummaryBullets.map((b, i) => (
              <li key={i}>{b}</li>
            ))}
          </ul>
          <div className="tb-slide-dark-footer">Summary Takeaway · Any Questions?</div>
        </div>
      )}
    </div>
  </div>
);

export const CheckLookUpSpeakStrip: React.FC = () => (
  <div className="tb-cls-strip" role="img" aria-label="1. Check, 2. Look Up, 3. Speak visual guide">
    <div className="tb-cls-panel">
      <div className="tb-cls-step">1. CHECK</div>
      <svg viewBox="0 0 100 62" className="tb-cls-svg" aria-hidden="true">
        <circle cx="32" cy="24" r="11" fill="#e5e5e5" stroke="#000" strokeWidth="1.3" />
        <path d="M18 54 C18 40 46 40 46 54" fill="#fff" stroke="#000" strokeWidth="1.3" />
        <rect x="34" y="38" width="26" height="16" fill="#fff" stroke="#000" strokeWidth="1.2" />
        <line x1="38" y1="44" x2="56" y2="44" stroke="#000" strokeWidth="1" />
        <line x1="38" y1="49" x2="52" y2="49" stroke="#000" strokeWidth="1" />
        <path d="M37 28 L44 37" stroke="#000" strokeWidth="1" strokeDasharray="2 2" />
      </svg>
      <div className="tb-cls-caption">Check the text or your notes.</div>
    </div>

    <div className="tb-cls-panel">
      <div className="tb-cls-step">2. LOOK UP</div>
      <svg viewBox="0 0 100 62" className="tb-cls-svg" aria-hidden="true">
        <circle cx="28" cy="24" r="11" fill="#e5e5e5" stroke="#000" strokeWidth="1.3" />
        <path d="M14 54 C14 40 42 40 42 54" fill="#fff" stroke="#000" strokeWidth="1.3" />
        <circle cx="74" cy="25" r="10" fill="#f3f3f3" stroke="#000" strokeWidth="1.2" />
        <path d="M60 54 C60 41 88 41 88 54" fill="#fff" stroke="#000" strokeWidth="1.2" />
        <line x1="41" y1="24" x2="61" y2="24" stroke="#000" strokeWidth="1.3" strokeDasharray="3 2" />
      </svg>
      <div className="tb-cls-caption">Look up at your partner or audience.</div>
    </div>

    <div className="tb-cls-panel">
      <div className="tb-cls-step">3. SPEAK</div>
      <svg viewBox="0 0 100 62" className="tb-cls-svg" aria-hidden="true">
        <circle cx="28" cy="28" r="10.5" fill="#e5e5e5" stroke="#000" strokeWidth="1.3" />
        <path d="M14 54 C14 41 42 41 42 54" fill="#fff" stroke="#000" strokeWidth="1.3" />
        <rect x="44" y="6" width="44" height="14" rx="5" fill="#fff" stroke="#000" strokeWidth="1.1" />
        <text x="66" y="15.5" textAnchor="middle" fontSize="6.5" fontFamily="sans-serif">We should...</text>
        <circle cx="76" cy="30" r="10" fill="#f3f3f3" stroke="#000" strokeWidth="1.2" />
        <path d="M62 54 C62 42 90 42 90 54" fill="#fff" stroke="#000" strokeWidth="1.2" />
      </svg>
      <div className="tb-cls-caption">Speak clearly. (Don’t speak while looking down!)</div>
    </div>
  </div>
);
