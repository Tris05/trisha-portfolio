import RotatingMoon from "@/components/RotatingMoon";

const SECONDS_PER_ORBIT = 18;

// Fixed seed, so the server and browser render the same sky.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const STARS = Array.from({ length: 70 }, (_, i) => ({
  left: `${(random() * 100).toFixed(2)}%`,
  top: `${(random() * 78).toFixed(2)}%`,
  size: random() > 0.88 ? 3 : random() > 0.5 ? 2 : 1,
  opacity: Number((0.25 + random() * 0.5).toFixed(2)),
  delay: `-${(random() * 6).toFixed(2)}s`,
  twinkle: i % 3 === 0,
}));

export function Stars() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <style>{`@keyframes twinkle{50%{opacity:.08}}.twinkle{animation:twinkle 6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.twinkle{animation:none}.orbit-dot{display:none}}`}</style>
      {STARS.map((star, i) => (
        <span key={i} className={`absolute rounded-full bg-[#ffe4f3] ${star.twinkle ? "twinkle" : ""}`}
          style={{ left: star.left, top: star.top, width: star.size, height: star.size, opacity: star.opacity, animationDelay: star.delay }} />
      ))}
    </div>
  );
}

// An ellipse with radii 23 x 65. The left half passes behind the moon, the right half in front.
const ORBIT = "M50,-15 A23,65 0 1,1 50,115 A23,65 0 1,1 50,-15";

function Orbit({ side }: { side: "back" | "front" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
      <g transform="rotate(35 50 50)">
        <clipPath id={`orbit-${side}`}><rect x={side === "back" ? 0 : 50} y="-30" width="50" height="160" /></clipPath>
        <g clipPath={`url(#orbit-${side})`}>
          <path d={ORBIT} fill="none" stroke="#ffb0e0" strokeOpacity={side === "back" ? 0.2 : 0.4} strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <circle className="orbit-dot" r="1.1" fill="#ffd3ec" style={{ filter: "drop-shadow(0 0 4px #ff9fd4)" }}>
            <animateMotion dur={`${SECONDS_PER_ORBIT}s`} repeatCount="indefinite" path={ORBIT} />
          </circle>
        </g>
      </g>
    </svg>
  );
}

export default function MoonScene() {
  return (
    // Sits just above the name: the lower third of the moon is behind the letters.
    <div className="pointer-events-none absolute left-1/2 z-0 hidden aspect-square w-[min(36vw,62vh)] -translate-x-1/2 md:block"
      style={{ bottom: "calc(100% - min(12vw, 20.67vh) - 1vw)" }}>
      <Orbit side="back" />
      <RotatingMoon className="relative h-full w-full rounded-full shadow-[0_0_120px_#d14e8c40]" />
      <Orbit side="front" />
    </div>
  );
}
