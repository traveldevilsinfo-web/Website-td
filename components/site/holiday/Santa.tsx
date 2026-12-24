/** Flat-style sleigh and two reindeer, facing right. Flight path and gallop live in globals.css (.santa). */
function Deer({ x, y, lead }: { x: number; y: number; lead?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="santa-deer" style={{ animationDelay: lead ? "-0.35s" : "0s" }}>
        <g fill="none" stroke="#6b4226" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 50 L12 60 L0 57 M55 50 L70 57 L79 51" />
          <path d="M28 52 L19 66 L7 70 M51 52 L62 65 L73 65" stroke="#8a5834" />
        </g>
        <path d="M16 42 Q9 36 10 31 Q17 33 21 39Z" fill="#f3e9d8" />
        <path d="M17 45 Q18 35 32 36 Q45 38 51 33 Q57 27 61 16 L71 21 Q69 38 62 48 Q56 56 42 54 Q18 56 17 45Z" fill="#9a6640" />
        <path d="M59 17 Q63 9 72 11 L85 17 Q88 21 84 23 Q74 25 66 24Z" fill="#9a6640" />
        <path d="M61 13 L52 10 Q55 17 61 17Z" fill="#7d4f2e" />
        <path d="M65 11 Q58 2 60 -8 M61 0 Q55 -2 53 -8 M69 11 Q68 1 75 -6 M70 2 Q66 -3 67 -9" fill="none" stroke="#e3c48f" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="74" cy="15.5" r="1.5" fill="#1c1210" />
        <circle cx="86" cy="19" r={lead ? 3.6 : 2.6} fill={lead ? "#ff4436" : "#2b1a12"} />
        <path d="M57 28 L68 34" stroke="#d3303c" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M39 37 Q36 46 40 54" fill="none" stroke="#d3303c" strokeWidth="3.5" />
        <circle cx="65" cy="37" r="2.6" fill="#f3b63f" />
      </g>
    </g>
  );
}

export function Santa({ still }: { still: boolean }) {
  return (
    <div className="santa" data-still={still || undefined} aria-hidden>
      <svg viewBox="-60 -18 440 140" className="santa-bob">
        {[[-12, 88, 2.4], [-26, 74, 1.7], [-34, 98, 2], [-46, 84, 1.4], [-54, 104, 1.6], [-18, 108, 1.4]].map(([x, y, r], i) => (
          <circle key={i} className="santa-spark" cx={x} cy={y} r={r} fill="#f7c95c" style={{ animationDelay: `${-i * 0.3}s` }} />
        ))}
        {/* reins */}
        <path d="M88 58 Q150 74 206 50 M88 58 Q190 82 300 38" fill="none" stroke="#d9a441" strokeWidth="1.6" />
        <Deer x={160} y={18} />
        <Deer x={266} y={4} lead />
        {/* sack */}
        <path d="M14 66 Q2 34 24 26 Q30 22 36 27 Q58 36 50 68Z" fill="#7a5230" />
        <path d="M22 28 Q29 33 38 28 L41 20 Q30 24 20 20Z" fill="#94683f" />
        <rect x="8" y="22" width="13" height="13" rx="1.5" fill="#2f7a57" transform="rotate(-14 14 28)" />
        <path d="M14 21 L17 35" stroke="#f3e9d8" strokeWidth="2.4" />
        {/* Santa */}
        <path d="M46 76 Q44 46 62 42 Q82 42 84 76Z" fill="#d3303c" />
        <path d="M46 66 L84 66" stroke="#231815" strokeWidth="5" />
        <rect x="63" y="62.5" width="8" height="7" rx="1" fill="none" stroke="#f3b63f" strokeWidth="2" />
        <path d="M64 50 Q74 60 86 58" fill="none" stroke="#b32531" strokeWidth="9" strokeLinecap="round" />
        <circle cx="88" cy="58" r="5" fill="#f3e9d8" />
        <circle cx="66" cy="30" r="11" fill="#f2c3a0" />
        <path d="M56 30 Q54 50 68 52 Q82 48 78 32 Q72 38 66 35 Q60 35 56 30Z" fill="#fffaf0" />
        <circle cx="71" cy="28" r="1.5" fill="#231815" /><circle cx="76.5" cy="31" r="2.4" fill="#e58f78" />
        <path d="M54 24 Q56 6 70 9 Q56 2 42 12 Q38 16 40 20 Q48 14 54 24Z M54 24 Q58 6 68 10 Q76 14 77 22Z" fill="#d3303c" />
        <path d="M54 24.5 Q66 19 78 23" fill="none" stroke="#fffaf0" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="39" cy="21" r="4.6" fill="#fffaf0" />
        {/* sleigh */}
        <path d="M2 56 Q-2 44 8 44 Q18 45 20 58 Q22 66 34 66 L92 66 Q106 66 110 52 Q113 44 121 48 Q127 53 122 66 Q116 94 92 94 L28 94 Q8 92 2 56Z" fill="#b8202c" />
        <path d="M9 60 Q14 84 32 86 L90 86 Q107 85 114 62" fill="none" stroke="#f3b63f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M34 94 L30 106 M86 94 L90 106" stroke="#d9a441" strokeWidth="3.4" />
        <path d="M6 100 Q10 107 20 107 L108 107 Q128 107 130 92 Q129 86 123 88" fill="none" stroke="#d9a441" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
