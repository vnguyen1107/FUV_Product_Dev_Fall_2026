import React from 'react'

// Original placeholder artwork in the same pastel style as the real app.
// MoMo's own illustrations, mascot and logo are NOT copied. If MoMo shares assets,
// replace these components (keep the same props).

export const ART = {
  yellow: { base: '#FEF6D6', wave: '#FDF0B8', line: '#F3D36A', accent: '#F7C948' },
  green: { base: '#F2F9E1', wave: '#E5F4C4', line: '#BFE28A', accent: '#9ED163' },
  pink: { base: '#FEEEF4', wave: '#FCDDE9', line: '#F5B3CB', accent: '#F28CB3' },
  blue: { base: '#E9F4FD', wave: '#D5EAFB', line: '#A6CFF3', accent: '#7DB7EE' },
}
export const ART_KEYS = Object.keys(ART)

const Sparkle = ({ x, y, r, color }) => (
  <path d={`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r}Z`}
    fill="none" stroke={color} strokeWidth="2.2" strokeLinejoin="round" />
)

// Background of a Quỹ card / Quỹ detail header.
export function QuyArt({ art = 'yellow', className = '', style }) {
  const c = ART[art] || ART.yellow
  return (
    <svg className={className} style={style} viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="160" fill={c.base} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M0 ${18 + i * 22} Q100 ${4 + i * 22} 200 ${18 + i * 22} T400 ${18 + i * 22}`} fill="none" stroke={c.wave} strokeWidth="9" />
      ))}
      <path d="M-10 150 Q60 100 130 128 Q190 88 260 120 Q330 92 410 118 V170 H-10Z" fill="#fff" opacity=".55" />
      <path d="M-10 150 Q60 100 130 128 Q190 88 260 120 Q330 92 410 118" fill="none" stroke={c.line} strokeWidth="2.2" />
      {/* coin + rising bars + arrow */}
      <circle cx="92" cy="78" r="20" fill="none" stroke={c.line} strokeWidth="2.5" />
      <circle cx="92" cy="78" r="12" fill="none" stroke={c.line} strokeWidth="2" />
      <path d="M70 140v-18h12v18M88 140v-28h12v28M106 140v-38h12v38" fill="none" stroke={c.line} strokeWidth="2.3" />
      <path d="M66 112l28-24 14 10 26-26M122 70h13v13" fill="none" stroke={c.line} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* ribbon loop */}
      <path d="M210 120c-20-10-6-40 10-30s-4 34-16 22c-10-10 18-30 34-16" fill="none" stroke={c.line} strokeWidth="2.4" strokeLinecap="round" />
      {/* piggy-ish jar */}
      <rect x="292" y="60" width="44" height="40" rx="14" fill="none" stroke={c.line} strokeWidth="2.4" />
      <path d="M305 60v-6h18v6M300 80h28" fill="none" stroke={c.line} strokeWidth="2.2" />
      <Sparkle x={170} y={68} r={13} color={c.line} />
      <Sparkle x={262} y={34} r={9} color={c.line} />
      <Sparkle x={360} y={128} r={7} color={c.line} />
      <circle cx="240" cy="70" r="4" fill={c.accent} opacity=".7" />
    </svg>
  )
}

// Small money badge shown before amounts (stands in for the wallet logo; not MoMo's logo).
export const MoneyBadge = ({ size = 18 }) => (
  <span className="money-badge" style={{ width: size, height: size, fontSize: size * 0.62 }} aria-hidden="true">₫</span>
)

export const Avatar = ({ initials, size = 32, ring }) => (
  <span className={`avatar ${ring ? 'ring' : ''}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>{initials}</span>
)

// Illustrations for "Quỹ một mình / hai mình / nhiều mình" (simple original figures).
function Person({ x, y, s = 1, color, arms = 'up' }) {
  const t = (dx, dy) => `${x + dx * s} ${y + dy * s}`
  return (
    <g fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={x} cy={y} r={11 * s} fill="#fff" />
      <path d={`M${t(-9, -4)} Q${t(0, -16)} ${t(10, -5)}`} strokeWidth={4 * s} />
      <path d={`M${t(-12, 16)} Q${t(0, 12)} ${t(12, 16)} L${t(14, 52)} L${t(-14, 52)} Z`} fill={color} fillOpacity=".25" />
      {arms === 'up'
        ? <path d={`M${t(-12, 20)} L${t(-30, 0)} M${t(12, 20)} L${t(30, 0)}`} />
        : <path d={`M${t(-12, 20)} L${t(-26, 40)} M${t(12, 20)} L${t(26, 40)}`} />}
      <path d={`M${t(-8, 52)} L${t(-12, 82)} M${t(8, 52)} L${t(12, 82)}`} />
    </g>
  )
}

export function TypeArt({ type }) {
  const conf = {
    mot: { bg: '#F1F7DC', wave: '#E2F0B5', people: [[150, 34, 1, '#D2512B', 'up']] },
    hai: { bg: '#E4F7EF', wave: '#C9EEDD', people: [[128, 40, 0.9, '#E0377D', 'up'], [172, 34, 0.95, '#E0377D', 'down']] },
    nhieu: { bg: '#F1F0FA', wave: '#E1DEF5', people: [[112, 46, 0.8, '#4E9A3A', 'up'], [150, 32, 0.85, '#4E9A3A', 'down'], [188, 40, 0.8, '#4E9A3A', 'up']] },
  }[type]
  return (
    <svg className="type-art" viewBox="0 0 220 120" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M40 ${70 + i * 12} Q120 ${58 + i * 12} 220 ${70 + i * 12}`} fill="none" stroke={conf.wave} strokeWidth="7" />
      ))}
      {conf.people.map(([x, y, s, c, arms], i) => <Person key={i} x={x} y={y} s={s} color={c} arms={arms} />)}
    </svg>
  )
}

// "Bạn có biết" illustration: a jar of coins with a speech cloud.
export function JarArt() {
  const b = '#4A90E2'
  return (
    <svg viewBox="0 0 300 300" className="jar-art" aria-hidden="true">
      <path d="M70 70c-18 0-22-26-2-30 0-22 32-26 40-10 12-16 42-10 40 10 22 0 24 28 4 32 6 22-24 32-38 18-12 14-40 8-40-10-10 2-14-6-4-10z"
        fill="#fff" stroke={b} strokeWidth="2.5" />
      <text x="108" y="60" textAnchor="middle" fill={b} fontSize="15">Lãi suất đến</text>
      <text x="108" y="82" textAnchor="middle" fill={b} fontSize="17">4%/ năm</text>
      <rect x="140" y="110" width="110" height="22" rx="6" fill="#EAF3FD" stroke={b} strokeWidth="2.5" />
      <path d="M130 140c0-6 4-8 10-8h110c6 0 10 2 10 8v130c0 10-6 16-16 16H146c-10 0-16-6-16-16z" fill="#F3F8FE" stroke={b} strokeWidth="2.5" />
      {[[165, 250], [205, 255], [185, 220], [225, 215], [170, 190]].map(([cx, cy], i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy} rx="22" ry="22" fill="#DCEBFC" stroke={b} strokeWidth="2.2" />
          <text x={cx} y={cy + 7} textAnchor="middle" fill={b} fontSize="20" fontWeight="700">$</text>
        </g>
      ))}
      <path d="M40 286c10-40 30-70 70-80M60 200c20-10 40-6 60 4" fill="none" stroke="#B0306A" strokeWidth="3" strokeLinecap="round" />
      <circle cx="72" cy="176" r="18" fill="#fff" stroke="#B0306A" strokeWidth="3" />
    </svg>
  )
}

// Small illustration used in the pin-utilities banners.
export const PinArt = () => (
  <svg viewBox="0 0 80 80" className="pin-art" aria-hidden="true">
    <rect width="80" height="80" rx="12" fill="#DDEEFF" />
    <rect x="16" y="10" width="40" height="62" rx="7" fill="#F4F9FF" stroke="#2F6FD6" strokeWidth="2" />
    <rect x="22" y="22" width="12" height="12" rx="2" fill="#B9D7F7" /><rect x="38" y="22" width="12" height="12" rx="2" fill="#B9D7F7" />
    <rect x="22" y="44" width="28" height="12" rx="3" fill="#fff" stroke="#EC2F95" strokeWidth="1.8" />
    <path d="M52 30l12 12-6 2-10 10-3-3 10-10z" fill="#EC2F95" /><path d="M48 51l-8 8" stroke="#EC2F95" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
)
