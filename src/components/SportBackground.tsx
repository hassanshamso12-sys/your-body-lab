export function SportBackground() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        style={{ inlineSize: '100%', blockSize: '100%' }}
      >
        {/* Top-right outlined concentric athletic rings */}
        <g fill="none" stroke="var(--bg-shape-stroke)" strokeOpacity="0.09">
          <circle cx="1320" cy="110" r="190" strokeWidth="2.5" />
          <circle cx="1320" cy="110" r="250" strokeWidth="1.5" strokeDasharray="10 10" />
          <circle cx="1320" cy="110" r="320" strokeWidth="1.5" />
        </g>

        {/* Bottom-left outlined concentric rings */}
        <g fill="none" stroke="var(--bg-shape-stroke)" strokeOpacity="0.08">
          <circle cx="110" cy="810" r="160" strokeWidth="2.5" />
          <circle cx="110" cy="810" r="230" strokeWidth="1.5" />
          <circle cx="110" cy="810" r="300" strokeWidth="1.5" strokeDasharray="8 12" />
        </g>

        {/* Sportive diagonal speed chevrons (outlined, low-opacity) */}
        <g fill="none" stroke="var(--bg-shape-stroke)" strokeOpacity="0.08" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M980,760 L1050,690 L1120,760" />
          <path d="M1040,760 L1110,690 L1180,760" />
          <path d="M1100,760 L1170,690 L1240,760" />

          <path d="M260,120 L310,70 L360,120" />
          <path d="M305,120 L355,70 L405,120" />
        </g>

        {/* Outlined athletic rounded geometric frames & diagonal track lines */}
        <g fill="none" stroke="var(--bg-shape-stroke)" strokeOpacity="0.075" strokeWidth="2">
          <rect x="64" y="240" width="140" height="140" rx="28" transform="rotate(14 134 310)" />
          <rect x="1220" y="420" width="170" height="170" rx="34" transform="rotate(-18 1305 505)" />
          <polygon points="720,40 770,70 770,130 720,160 670,130 670,70" />
          <line x1="-60" y1="620" x2="360" y2="200" strokeWidth="1.5" />
          <line x1="-20" y1="660" x2="400" y2="240" strokeWidth="1.5" strokeDasharray="6 10" />
          <line x1="1060" y1="920" x2="1500" y2="480" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
}
