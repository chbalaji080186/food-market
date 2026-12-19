// Original illustrated "packshot" artwork drawn in SVG — no third-party product photos or logos.
// Replace with your own product photography when ready (see README → Product images).
import type { Shape } from '@/lib/data';

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt * 255)));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `rgb(${r},${g},${b})`;
}

function tint(hex: string, t: number) {
  const n = parseInt(hex.slice(1), 16);
  const m = (v: number) => Math.round(v + (255 - v) * t);
  return `rgb(${m(n >> 16)},${m((n >> 8) & 255)},${m(n & 255)})`;
}

function wrap(label: string, max = 11): string[] {
  const words = label.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

function Label({ x, y, w, brand, name, color }: { x: number; y: number; w: number; brand: string; name: string; color: string }) {
  const lines = wrap(name, Math.floor(w / 8));
  const h = 22 + lines.length * 13;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={6} fill="#fff" opacity={0.95} />
      <text x={x + w / 2} y={y + 13} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={shade(color, -0.25)} letterSpacing=".4">
        {brand.toUpperCase()}
      </text>
      {lines.map((l, i) => (
        <text key={i} x={x + w / 2} y={y + 27 + i * 13} textAnchor="middle" fontSize="11" fontWeight="800" fill="#1c2420">
          {l}
        </text>
      ))}
    </g>
  );
}

export default function PackArt({
  shape,
  color,
  name,
  brand,
  className = '',
}: {
  shape: Shape;
  color: string;
  name: string;
  brand: string;
  className?: string;
}) {
  const dark = shade(color, -0.18);
  const light = shade(color, 0.18);
  const bg = tint(color, 0.8);
  let body: React.ReactNode;

  switch (shape) {
    case 'sack':
      body = (
        <>
          <path d="M58 52 Q100 38 142 52 L152 168 Q100 182 48 168 Z" fill={color} />
          <path d="M70 52 Q100 30 130 52 L124 40 Q100 26 76 40 Z" fill={dark} />
          <rect x="84" y="34" width="32" height="8" rx="4" fill={light} />
          <Label x={62} y={92} w={76} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'pouch':
      body = (
        <>
          <path d="M56 50 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8 l4 8 L146 172 Q100 180 54 172 Z" fill={color} />
          <rect x="56" y="56" width="88" height="14" fill={dark} opacity=".45" />
          <Label x={62} y={92} w={76} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'bottle':
      body = (
        <>
          <rect x="88" y="22" width="24" height="14" rx="3" fill={dark} />
          <path d="M90 36 h20 v14 q24 12 24 36 v80 q0 10 -10 10 h-48 q-10 0 -10 -10 v-80 q0 -24 24 -36 Z" fill={color} />
          <path d="M74 90 v70" stroke={light} strokeWidth="6" strokeLinecap="round" opacity=".7" />
          <Label x={70} y={104} w={60} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'box':
      body = (
        <>
          <path d="M58 58 L82 42 H150 L126 58 Z" fill={light} />
          <path d="M126 58 L150 42 V158 L126 174 Z" fill={dark} />
          <rect x="58" y="58" width="68" height="116" fill={color} />
          <Label x={60} y={98} w={64} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'jar':
      body = (
        <>
          <rect x="66" y="40" width="68" height="20" rx="5" fill={dark} />
          <rect x="60" y="58" width="80" height="112" rx="16" fill={color} />
          <path d="M70 72 v84" stroke={light} strokeWidth="6" strokeLinecap="round" opacity=".7" />
          <Label x={66} y={94} w={68} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'carton':
      body = (
        <>
          <path d="M66 60 L82 36 H118 L134 60 Z" fill={light} />
          <rect x="86" y="26" width="18" height="10" rx="2" fill={dark} />
          <rect x="66" y="60" width="68" height="112" fill={color} />
          <rect x="66" y="60" width="68" height="18" fill="#fff" opacity=".35" />
          <Label x={68} y={98} w={64} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'loaf':
      body = (
        <>
          <path d="M44 150 V100 Q44 62 100 62 Q156 62 156 100 V150 Q156 160 146 160 H54 Q44 160 44 150 Z" fill={color} />
          <path d="M56 98 Q100 76 144 98" stroke={light} strokeWidth="5" fill="none" strokeLinecap="round" />
          <Label x={60} y={104} w={80} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'packet':
      body = (
        <>
          <path d="M50 54 Q100 44 150 54 L144 160 Q100 170 56 160 Z" fill={color} />
          <path d="M50 54 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10 l5 -10 l5 10" fill={dark} />
          <circle cx="132" cy="74" r="12" fill={light} opacity=".8" />
          <Label x={62} y={96} w={76} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'bar':
      body = (
        <>
          <rect x="34" y="72" width="132" height="70" rx="12" fill={color} />
          <rect x="34" y="72" width="22" height="70" rx="8" fill={dark} />
          <rect x="144" y="72" width="22" height="70" rx="8" fill={dark} />
          <Label x={60} y={82} w={80} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'tube':
      body = (
        <>
          <path d="M40 92 L150 76 L150 136 L40 120 Z" fill={color} />
          <rect x="150" y="90" width="18" height="32" rx="4" fill={dark} />
          <path d="M40 90 l-6 2 v30 l6 2" fill={dark} />
          <Label x={62} y={84} w={78} brand={brand} name={name} color={color} />
        </>
      );
      break;
    case 'produce':
    default:
      body = (
        <>
          <ellipse cx="100" cy="168" rx="62" ry="8" fill="#000" opacity=".08" />
          <circle cx="74" cy="128" r="30" fill={dark} />
          <circle cx="126" cy="128" r="30" fill={dark} />
          <circle cx="100" cy="108" r="36" fill={color} />
          <circle cx="88" cy="96" r="9" fill="#fff" opacity=".35" />
          <path d="M100 74 q4 -16 20 -20 q-4 16 -20 20" fill="#3e9a4f" />
          <path d="M100 74 v-10" stroke="#5a3d1f" strokeWidth="4" strokeLinecap="round" />
        </>
      );
  }

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={`${name} – illustration`}>
      <rect width="200" height="200" rx="18" fill={bg} />
      <circle cx="160" cy="40" r="46" fill="#fff" opacity=".25" />
      {body}
    </svg>
  );
}
