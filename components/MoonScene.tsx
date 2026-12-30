"use client";
import { useRef, type PointerEvent } from "react";
import { motion, useReducedMotion, type MotionValue } from "framer-motion";
import RotatingMoon, { type MoonDrive } from "@/components/RotatingMoon";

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
      <style>{`@keyframes twinkle{50%{opacity:.08}}.twinkle{animation:twinkle 6s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.twinkle{animation:none}.orbit-dot{display:none}}@keyframes moon-ping{70%,100%{transform:scale(3.4);opacity:0}}.moon-ping:after{content:"";position:absolute;inset:0;border-radius:99px;border:1px solid #ffb0e0;animation:moon-ping 2.4s ease-out infinite}`}</style>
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

type Props = {
  open: boolean;
  onToggle: () => void;
  driftX: MotionValue<number>;
  driftY: MotionValue<number>;
  setting: MotionValue<number>;
};

// Click to roll the moon aside, drag to spin it.
export default function MoonScene({ open, onToggle, driftX, driftY, setting }: Props) {
  const drive = useRef<MoonDrive>({ nudge: 0, velocity: 0 });
  const drag = useRef({ active: false, lastX: 0, lastTime: 0, distance: 0 });
  const reduced = useReducedMotion();

  const grab = (event: PointerEvent<HTMLButtonElement>) => {
    drag.current = { active: true, lastX: event.clientX, lastTime: event.timeStamp, distance: 0 };
    drive.current.velocity = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const pull = (event: PointerEvent<HTMLButtonElement>) => {
    const state = drag.current;
    if (!state.active) return;
    const moved = event.clientX - state.lastX;
    const turn = -moved / (event.currentTarget.clientWidth / 2);
    const seconds = Math.max((event.timeStamp - state.lastTime) / 1000, 0.008);
    state.distance += Math.abs(moved);
    state.lastX = event.clientX;
    state.lastTime = event.timeStamp;
    drive.current.nudge += turn;
    drive.current.velocity = Math.max(-6, Math.min(6, turn / seconds));
  };
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    drag.current.active = false;
    // Holding still before letting go should not fling the moon.
    if (event.timeStamp - drag.current.lastTime > 80) drive.current.velocity = 0;
  };
  const click = () => {
    const dragged = drag.current.distance > 6;
    drag.current.distance = 0;
    if (dragged) return;
    drive.current.velocity = open ? -4.5 : 4.5;
    onToggle();
  };

  return (
    // Sits just above the name: the lower third of the moon is behind the letters.
    <div className="pointer-events-none absolute left-1/2 z-0 hidden aspect-square w-[min(36vw,62vh)] -translate-x-1/2 md:block"
      style={{ bottom: "calc(100% - min(12vw, 20.67vh) - 1vw)" }}>
      <motion.div className="h-full w-full" style={{ y: setting }}>
        <motion.div className="h-full w-full" initial={false} animate={{ x: open ? "-25vw" : "0vw", scale: open ? 1.06 : 1 }}
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 55, damping: 15, mass: 1 }}>
          <motion.div className="relative h-full w-full" style={{ x: driftX, y: driftY }}>
            <Orbit side="back" />
            <button type="button" aria-expanded={open} aria-controls="moon-intro" aria-label={open ? "Send the moon back" : "Move the moon aside to read an introduction"}
              onPointerDown={grab} onPointerMove={pull} onPointerUp={release} onPointerCancel={release} onClick={click}
              className="pointer-events-auto relative block h-full w-full cursor-grab touch-pan-y rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#ffb0e0] focus-visible:ring-offset-8 focus-visible:ring-offset-[#13010D] active:cursor-grabbing">
              <RotatingMoon drive={drive} className="relative h-full w-full rounded-full shadow-[0_0_120px_#d14e8c40]" />
            </button>
            <Orbit side="front" />
            <motion.span aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: 0.4, delay: open ? 0 : 1.1 }}
              className="absolute right-[93%] top-[16%] flex items-center gap-3 whitespace-nowrap text-sm text-[#F6DCEB]/85">
              Click the moon<span className="h-px w-[4vw] bg-[#ffb0e0]/60" /><span className="moon-ping relative h-2 w-2 rounded-full bg-[#ffb0e0]" />
            </motion.span>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
