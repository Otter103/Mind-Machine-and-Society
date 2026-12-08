import React from 'react';
import type { TechnicalGraphicId } from '../../types/book';

interface TechnicalGraphicProps {
  graphicId: TechnicalGraphicId;
  title: string;
}

/**
 * Crisp monochrome vector engineering drawings designed for high-contrast B&W print.
 * Zero inline style attributes — purely SVG geometry and stroke attributes.
 */
export const TechnicalGraphic: React.FC<TechnicalGraphicProps> = ({ graphicId, title }) => {
  switch (graphicId) {
    case 'tape-measure':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical drawing of ${title}`}
        >
          {/* ABS Housing */}
          <path
            d="M 35 120 L 35 55 Q 35 28 65 28 L 106 28 Q 134 28 134 58 L 134 120 Z"
            fill="#f5f5f5"
            stroke="#000000"
            strokeWidth="2"
          />
          {/* Inner side grip recess */}
          <rect x="52" y="46" width="64" height="58" rx="12" fill="#ffffff" stroke="#000000" strokeWidth="1.2" />
          <circle cx="84" cy="75" r="14" fill="#ebebeb" stroke="#000000" strokeWidth="1.1" />
          <text x="84" y="79" textAnchor="middle" fontSize="9" fontWeight="700" fill="#000000">
            5 m
          </text>
          {/* Top Thumb Lock */}
          <path d="M 110 28 L 116 18 L 132 22 L 128 33" fill="#e5e5e5" stroke="#000000" strokeWidth="1.5" />
          {/* Steel Blade */}
          <rect x="134" y="102" width="114" height="18" fill="#ffffff" stroke="#000000" strokeWidth="1.6" />
          {/* Millimeter & Centimeter scale ticks */}
          {[142, 150, 158, 166, 174, 182, 190, 198, 206, 214, 222, 230, 238].map((x, i) => (
            <line
              key={x}
              x1={x}
              y1="102"
              x2={x}
              y2={i % 2 === 0 ? '111' : '107'}
              stroke="#000000"
              strokeWidth="1"
            />
          ))}
          <text x="150" y="118" fontSize="7" fill="#000000">1</text>
          <text x="174" y="118" fontSize="7" fill="#000000">2</text>
          <text x="198" y="118" fontSize="7" fill="#000000">3</text>
          <text x="222" y="118" fontSize="7" fill="#000000">4</text>
          {/* End Zero-Point Hook */}
          <path d="M 248 101 L 254 101 L 254 128 L 249 128 L 249 120 L 248 120 Z" fill="#000000" />
          {/* Callout Leaders */}
          <line x1="125" y1="19" x2="160" y2="19" stroke="#000000" strokeWidth="0.8" />
          <text x="164" y="22" fontSize="8.5" fontWeight="600" fill="#000000">Thumb Lock</text>
          <line x1="84" y1="28" x2="84" y2="14" stroke="#000000" strokeWidth="0.8" />
          <text x="48" y="11" fontSize="8.5" fontWeight="600" fill="#000000">ABS Casing</text>
          <line x1="190" y1="102" x2="190" y2="82" stroke="#000000" strokeWidth="0.8" />
          <text x="162" y="78" fontSize="8.5" fontWeight="600" fill="#000000">Steel Blade</text>
          <line x1="252" y1="128" x2="252" y2="140" stroke="#000000" strokeWidth="0.8" />
          <text x="200" y="146" fontSize="8.5" fontWeight="600" fill="#000000">Zero-Point Hook</text>
        </svg>
      );

    case 'screwdriver':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical drawing of ${title}`}
        >
          {/* Fluted Ergonomic Handle */}
          <path
            d="M 24 62 Q 16 75 24 88 L 96 92 Q 108 92 110 84 L 110 66 Q 108 58 96 58 Z"
            fill="#f2f2f2"
            stroke="#000000"
            strokeWidth="1.9"
          />
          {/* Handle flutes */}
          <line x1="30" y1="68" x2="98" y2="68" stroke="#000000" strokeWidth="1" />
          <line x1="28" y1="75" x2="100" y2="75" stroke="#000000" strokeWidth="1" />
          <line x1="30" y1="82" x2="98" y2="82" stroke="#000000" strokeWidth="1" />
          {/* Bolster collar */}
          <rect x="110" y="68" width="12" height="14" fill="#d9d9d9" stroke="#000000" strokeWidth="1.4" />
          {/* Steel Shaft */}
          <rect x="122" y="72" width="108" height="6" fill="#ffffff" stroke="#000000" strokeWidth="1.5" />
          {/* Phillips Cross-Tip */}
          <path d="M 230 71 L 254 73.5 L 254 76.5 L 230 79 Z" fill="#e5e5e5" stroke="#000000" strokeWidth="1.4" />
          <line x1="232" y1="75" x2="254" y2="75" stroke="#000000" strokeWidth="1.1" />
          {/* Tip cross-section inset */}
          <circle cx="242" cy="34" r="14" fill="#ffffff" stroke="#000000" strokeWidth="1" strokeDasharray="2 2" />
          <path d="M 236 34 L 248 34 M 242 28 L 242 40" stroke="#000000" strokeWidth="2.4" />
          <text x="218" y="16" fontSize="8" fontWeight="600" fill="#000000">Phillips #2 Tip</text>
          {/* Leaders */}
          <line x1="64" y1="58" x2="64" y2="34" stroke="#000000" strokeWidth="0.8" />
          <text x="28" y="29" fontSize="8.5" fontWeight="600" fill="#000000">Fluted Handle</text>
          <line x1="172" y1="78" x2="172" y2="112" stroke="#000000" strokeWidth="0.8" />
          <text x="130" y="124" fontSize="8.5" fontWeight="600" fill="#000000">Hardened Steel Shaft</text>
          <line x1="116" y1="82" x2="116" y2="112" stroke="#000000" strokeWidth="0.8" />
          <text x="80" y="124" fontSize="8.5" fontWeight="600" fill="#000000">Bolster</text>
        </svg>
      );

    case 'caliper':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical drawing of ${title}`}
        >
          {/* Fixed Internal Jaw (top left) */}
          <path d="M 46 58 L 46 28 L 56 44 L 56 58 Z" fill="#f2f2f2" stroke="#000000" strokeWidth="1.5" />
          {/* Sliding Internal Jaw */}
          <path d="M 98 58 L 98 44 L 108 28 L 108 58 Z" fill="#e5e5e5" stroke="#000000" strokeWidth="1.5" />
          {/* Main Beam */}
          <rect x="46" y="58" width="194" height="16" fill="#ffffff" stroke="#000000" strokeWidth="1.6" />
          {/* Scale graduations */}
          {Array.from({ length: 18 }).map((_, i) => {
            const x = 62 + i * 9;
            return (
              <line
                key={x}
                x1={x}
                y1="58"
                x2={x}
                y2={i % 5 === 0 ? '67' : '63'}
                stroke="#000000"
                strokeWidth="0.9"
              />
            );
          })}
          {/* Depth Rod */}
          <rect x="240" y="64" width="26" height="4" fill="#d9d9d9" stroke="#000000" strokeWidth="1.2" />
          {/* Fixed External Jaw (bottom left) */}
          <path d="M 46 74 L 46 126 L 56 116 L 62 74 Z" fill="#f2f2f2" stroke="#000000" strokeWidth="1.6" />
          {/* Sliding Vernier Carriage + External Jaw */}
          <path
            d="M 98 74 L 154 74 L 154 88 L 112 88 L 106 116 L 98 126 Z"
            fill="#e8e8e8"
            stroke="#000000"
            strokeWidth="1.6"
          />
          {/* Locking Screw */}
          <rect x="122" y="49" width="8" height="9" fill="#ffffff" stroke="#000000" strokeWidth="1.2" />
          <line x1="120" y1="49" x2="132" y2="49" stroke="#000000" strokeWidth="2" />
          {/* Thumb Roller */}
          <circle cx="145" cy="91" r="4.5" fill="#ffffff" stroke="#000000" strokeWidth="1.2" />
          {/* Callouts */}
          <text x="18" y="22" fontSize="8" fontWeight="600" fill="#000000">Internal Jaws</text>
          <text x="148" y="42" fontSize="8" fontWeight="600" fill="#000000">Locking Screw</text>
          <text x="210" y="50" fontSize="8" fontWeight="600" fill="#000000">Depth Rod</text>
          <line x1="252" y1="64" x2="245" y2="53" stroke="#000000" strokeWidth="0.8" />
          <text x="162" y="106" fontSize="8" fontWeight="600" fill="#000000">Vernier Scale (0.05 mm)</text>
          <text x="34" y="141" fontSize="8" fontWeight="600" fill="#000000">External Jaws</text>
        </svg>
      );

    case 'gear-train':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical diagram of ${title}`}
        >
          {/* Input Gear */}
          <circle cx="88" cy="78" r="28" fill="#f3f3f3" stroke="#000000" strokeWidth="1.8" strokeDasharray="6 3" />
          <circle cx="88" cy="78" r="20" fill="#ffffff" stroke="#000000" strokeWidth="1.4" />
          <circle cx="88" cy="78" r="6" fill="#000000" />
          {/* Output Gear */}
          <circle cx="164" cy="78" r="44" fill="#f3f3f3" stroke="#000000" strokeWidth="1.8" strokeDasharray="7 3" />
          <circle cx="164" cy="78" r="34" fill="#ffffff" stroke="#000000" strokeWidth="1.4" />
          <circle cx="164" cy="78" r="8" fill="#000000" />
          {/* Flow Arrows */}
          <text x="22" y="34" fontSize="8.5" fontWeight="700" fill="#000000">INPUT (ω₁)</text>
          <text x="195" y="34" fontSize="8.5" fontWeight="700" fill="#000000">OUTPUT (ω₂)</text>
          <text x="108" y="140" fontSize="8.5" fontWeight="600" fill="#000000">3:1 Torque Conversion</text>
        </svg>
      );

    case 'circuit-flow':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical schematic of ${title}`}
        >
          <rect x="20" y="52" width="60" height="44" fill="#f3f3f3" stroke="#000000" strokeWidth="1.6" />
          <text x="50" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#000000">SENSOR</text>
          <text x="50" y="84" textAnchor="middle" fontSize="7.5" fill="#000000">Analog In</text>
          <line x1="80" y1="74" x2="108" y2="74" stroke="#000000" strokeWidth="1.6" />
          <polygon points="108,70 116,74 108,78" fill="#000000" />
          <rect x="116" y="46" width="66" height="56" fill="#ffffff" stroke="#000000" strokeWidth="1.8" />
          <text x="149" y="70" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#000000">ADC / DSP</text>
          <text x="149" y="84" textAnchor="middle" fontSize="7.5" fill="#000000">44.1 kHz</text>
          <line x1="182" y1="74" x2="206" y2="74" stroke="#000000" strokeWidth="1.6" />
          <polygon points="206,70 214,74 206,78" fill="#000000" />
          <rect x="214" y="52" width="50" height="44" fill="#f3f3f3" stroke="#000000" strokeWidth="1.6" />
          <text x="239" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#000000">ACTUATOR</text>
          <text x="239" y="84" textAnchor="middle" fontSize="7.5" fill="#000000">Output</text>
        </svg>
      );

    case 'lab-beaker':
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Lab apparatus diagram of ${title}`}
        >
          {/* Stand */}
          <line x1="48" y1="132" x2="232" y2="132" stroke="#000000" strokeWidth="2.2" />
          {/* Beaker */}
          <path d="M 98 34 L 102 132 L 178 132 L 182 34" fill="#ffffff" stroke="#000000" strokeWidth="1.8" />
          <line x1="94" y1="34" x2="184" y2="34" stroke="#000000" strokeWidth="1.8" />
          {/* Liquid level */}
          <rect x="103" y="78" width="74" height="53" fill="#ebebeb" stroke="none" />
          <line x1="102" y1="78" x2="178" y2="78" stroke="#000000" strokeWidth="1.2" strokeDasharray="4 2" />
          {/* Probe */}
          <line x1="140" y1="16" x2="140" y2="108" stroke="#000000" strokeWidth="2" />
          <text x="150" y="26" fontSize="8.5" fontWeight="600" fill="#000000">Thermal Probe</text>
          <text x="190" y="82" fontSize="8" fontWeight="600" fill="#000000">200 mL</text>
          <text x="190" y="114" fontSize="8" fontWeight="600" fill="#000000">100 mL</text>
        </svg>
      );

    case 'tensile-rig':
    default:
      return (
        <svg
          className="tb-graphic-svg"
          viewBox="0 0 280 150"
          role="img"
          aria-label={`Technical diagram of ${title}`}
        >
          <rect x="28" y="20" width="224" height="110" fill="#ffffff" stroke="#000000" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="48" y1="75" x2="232" y2="75" stroke="#000000" strokeWidth="1" strokeDasharray="2 2" />
          <line x1="140" y1="34" x2="140" y2="116" stroke="#000000" strokeWidth="1" strokeDasharray="2 2" />
          <text x="140" y="72" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#000000">
            {title || 'Technical Figure Container'}
          </text>
          <text x="140" y="88" textAnchor="middle" fontSize="8" fill="#444444">
            Vector Graphic Box (Monochrome Print)
          </text>
        </svg>
      );
  }
};
