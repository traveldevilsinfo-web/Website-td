// One 160×36 tile: a drooping wire with five bulbs, repeated along the bar. The glow is split into three layers that fade
// in turn, so a whole string of lights costs three opacity animations however wide the screen is.
const COLORS = ["#ffc531", "#ff3b4e", "#2fc47f", "#4aa8ff", "#ff8a2b"];
const bulbs = COLORS.map((c, i) => { const s = 0.1 + i * 0.2; return { c, x: 160 * s, y: 1 + 48 * s * (1 - s), r: (s - 0.5) * 24 }; });
const tile = (body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="36">${body}</svg>`)}")`;
const drop = "M-3 4C-5.4 9-3.6 14 0 14S5.4 9 3 4Z";

const base = tile(`<path d="M0 1Q80 25 160 1" fill="none" stroke="#24352c" stroke-width="1.6"/>` + bulbs.map((b) =>
  `<g transform="translate(${b.x} ${b.y}) rotate(${b.r})"><path d="${drop}" fill="${b.c}"/><path d="M-1.6 6.5Q-2.6 9-1.4 11" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"/><rect x="-2.6" y="-.5" width="5.2" height="5" rx="1" fill="#24352c"/></g>`).join(""));
const glows = [0, 1, 2].map((g) => tile(
  `<defs>${bulbs.map((b, i) => `<radialGradient id="g${i}"><stop stop-color="${b.c}" stop-opacity=".85"/><stop offset="1" stop-color="${b.c}" stop-opacity="0"/></radialGradient>`).join("")}</defs>`
  + bulbs.map((b, i) => (i % 3 === g ? `<g transform="translate(${b.x} ${b.y}) rotate(${b.r})"><circle cy="9" r="13" fill="url(#g${i})"/><path d="${drop}" fill="#fff" fill-opacity=".45"/></g>` : "")).join("")));

/** String of twinkling fairy lights hanging from the bottom edge of its (positioned) parent, or from its top with `inside`. */
export function Lights({ inside }: { inside?: boolean }) {
  return (
    <div className={`fest-lights ${inside ? "top-0" : "top-full"}`} aria-hidden>
      <i style={{ backgroundImage: base }} />
      {glows.map((g, i) => <i key={i} className="fest-glow" style={{ backgroundImage: g, animationDelay: `${i * -0.8}s` }} />)}
    </div>
  );
}
