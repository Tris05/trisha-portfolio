// Small objects that share the shelves with the books. All decorative.
import styles from "./LinkedInLibrary.module.css";

function MoonGlobe() {
  return <span className={styles.globe}>
    <img src="/moon.webp" alt="" loading="lazy" className={styles.globeMoon}/>
    <svg viewBox="0 0 80 110" className={styles.objectArt}>
      <defs><linearGradient id="globe-brass" x1="0" x2="1"><stop offset="0" stopColor="#6b4518"/><stop offset=".3" stopColor="#f3d48c"/><stop offset=".55" stopColor="#b98434"/><stop offset="1" stopColor="#5a3812"/></linearGradient></defs>
      <path d="M58 9A37 37 0 1 1 22 73" fill="none" stroke="url(#globe-brass)" strokeWidth="3.2" strokeLinecap="round"/>
      <circle cx="58" cy="9" r="3.2" fill="#e8c373"/><circle cx="22" cy="73" r="3.2" fill="#c99a4b"/>
      <path d="M37 79h6l1.5 17h-9z" fill="url(#globe-brass)"/>
      <path d="M22 103c0-6 8-8 18-8s18 2 18 8z" fill="url(#globe-brass)"/>
      <rect x="18" y="102" width="44" height="7" rx="2" fill="#3a1d10"/><rect x="18" y="102" width="44" height="1.4" fill="#a8703f"/>
    </svg>
  </span>;
}

function Trophy() {
  return <svg viewBox="0 0 80 110" className={styles.objectArt}>
    <defs>
      <linearGradient id="trophy-gold" x1="0" x2="1"><stop offset="0" stopColor="#7a4d12"/><stop offset=".22" stopColor="#ffe7a6"/><stop offset=".42" stopColor="#d9a441"/><stop offset=".72" stopColor="#a86f1f"/><stop offset=".88" stopColor="#f0c768"/><stop offset="1" stopColor="#6b420f"/></linearGradient>
      <linearGradient id="trophy-inside" x1="0" x2="1"><stop offset="0" stopColor="#4d2f08"/><stop offset="1" stopColor="#b17a28"/></linearGradient>
    </defs>
    <path d="M21 22C7 20 6 44 27 48M59 22c14-2 15 22-6 26" fill="none" stroke="url(#trophy-gold)" strokeWidth="3.6" strokeLinecap="round"/>
    <path d="M19 14h42c0 24-5 42-17 46v14h-8V60C24 56 19 38 19 14z" fill="url(#trophy-gold)"/>
    <ellipse cx="40" cy="14" rx="21" ry="4.2" fill="url(#trophy-inside)" stroke="#ffe7a6" strokeWidth="1"/>
    <ellipse cx="40" cy="66" rx="7" ry="3" fill="url(#trophy-gold)"/>
    <path d="M27 84c0-7 6-10 13-10s13 3 13 10z" fill="url(#trophy-gold)"/>
    <path d="M22 84h36l3 25H19z" fill="#2a130c"/><path d="M22 84h36l.4 2.5H21.6z" fill="#8a5432"/>
    <rect x="29" y="92" width="22" height="9" rx="1" fill="url(#trophy-gold)"/>
  </svg>;
}

const LEAVES = [[40, 66, -62, 1], [40, 66, -34, 1.18], [40, 66, -8, 1.3], [40, 66, 18, 1.22], [40, 66, 44, 1.1], [40, 66, 68, .92], [40, 67, -84, .8], [40, 67, 88, .72]];
function Plant() {
  return <svg viewBox="0 0 80 110" className={styles.objectArt}>
    <defs>
      <linearGradient id="plant-leaf" x1="0" x2="1"><stop offset="0" stopColor="#24482f"/><stop offset=".49" stopColor="#4f8558"/><stop offset=".51" stopColor="#386643"/><stop offset="1" stopColor="#1b3a26"/></linearGradient>
      <linearGradient id="plant-pot" x1="0" x2="1"><stop offset="0" stopColor="#8d6673"/><stop offset=".3" stopColor="#f5dfe5"/><stop offset=".65" stopColor="#cfa9b4"/><stop offset="1" stopColor="#6d4854"/></linearGradient>
    </defs>
    {LEAVES.map(([x, y, angle, scale]) => <g key={angle} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M0 4C-3-8-11-17-8-31-6-40-2-45 0-48 2-45 6-40 8-31 11-17 3-8 0 4z" fill="url(#plant-leaf)"/>
      <path d="M0 2V-44" stroke="#8fbd8c" strokeOpacity=".45" strokeWidth=".7"/>
    </g>)}
    <path d="M21 70h38l-5 36c-.4 2-2 3-4 3H30c-2 0-3.6-1-4-3z" fill="url(#plant-pot)"/>
    <rect x="18.5" y="66" width="43" height="8" rx="2.5" fill="url(#plant-pot)"/>
    <rect x="21" y="74" width="38" height="3" fill="#0003"/>
  </svg>;
}

const OBJECTS = [MoonGlobe, Trophy, Plant];

export default function ShelfObject({ shelf }: { shelf: number }) {
  const Item = OBJECTS[shelf % OBJECTS.length];
  return <span aria-hidden="true" className={styles.object}><Item/></span>;
}
