type Mood = 'awake' | 'happy' | 'sleepy'

export function Cat({ size = 48, mood = 'awake', tone = 'var(--cat)', className = '' }: { size?: number; mood?: Mood; tone?: string; className?: string }) {
  return (
    <svg className={`cat ${className}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M12 26 L14 6 L28 18 Z" fill={tone} />
      <path d="M52 26 L50 6 L36 18 Z" fill={tone} />
      <path d="M16 22 L17 12 L24 18 Z" fill="var(--cat-ear)" />
      <path d="M48 22 L47 12 L40 18 Z" fill="var(--cat-ear)" />
      <ellipse cx="32" cy="36" rx="24" ry="21" fill={tone} />
      {mood === 'awake' && (
        <g className="cat-eyes">
          <ellipse cx="23" cy="34" rx="3.2" ry="4" fill="var(--ink)" />
          <ellipse cx="41" cy="34" rx="3.2" ry="4" fill="var(--ink)" />
          <circle cx="24.2" cy="32.6" r="1.1" fill="var(--card)" />
          <circle cx="42.2" cy="32.6" r="1.1" fill="var(--card)" />
        </g>
      )}
      {mood === 'happy' && (
        <g fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round">
          <path d="M19 35 Q23 30 27 35" />
          <path d="M37 35 Q41 30 45 35" />
        </g>
      )}
      {mood === 'sleepy' && (
        <g fill="none" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round">
          <path d="M19 34 Q23 37 27 34" />
          <path d="M37 34 Q41 37 45 34" />
        </g>
      )}
      <ellipse cx="17" cy="42" rx="4" ry="2.4" fill="var(--blush)" />
      <ellipse cx="47" cy="42" rx="4" ry="2.4" fill="var(--blush)" />
      <path d="M30 40 L34 40 L32 42.5 Z" fill="var(--pink-deep)" />
      <path d="M32 42.5 Q30 46 27 45 M32 42.5 Q34 46 37 45" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
      <g stroke="var(--ink-soft)" strokeWidth="1.2" strokeLinecap="round">
        <path d="M4 38 L14 40" />
        <path d="M4 44 L14 43" />
        <path d="M60 38 L50 40" />
        <path d="M60 44 L50 43" />
      </g>
    </svg>
  )
}

export function Heart({ size = 18, className = '', fill = 'var(--pink)' }: { size?: number; className?: string; fill?: string }) {
  return (
    <svg className={`heart ${className}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.6-9.3C.8 8 3.1 4 7 4c2.2 0 3.7 1.2 5 3 1.3-1.8 2.8-3 5-3 3.9 0 6.2 4 4.6 7.7C19.5 16.4 12 21 12 21z" fill={fill} />
    </svg>
  )
}

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const Icon = {
  cup: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8 3c0 1.5 1.5 1.5 1.5 3M12 3c0 1.5 1.5 1.5 1.5 3" />
    </svg>
  ),
  phone: () => (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 7 7L16 14l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" />
    </svg>
  ),
  plus: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  trash: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
    </svg>
  ),
  send: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M4 12l16-8-6 16-2.5-6.5z" />
    </svg>
  ),
  bell: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" {...stroke}>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  ),
}

// A few hearts drifting up in the background; pure CSS, hidden under reduced motion.
export function FloatingHearts() {
  const hearts = [
    { left: '6%', delay: '0s', dur: '14s', size: 14 },
    { left: '18%', delay: '5s', dur: '18s', size: 10 },
    { left: '38%', delay: '9s', dur: '16s', size: 12 },
    { left: '62%', delay: '2s', dur: '20s', size: 16 },
    { left: '80%', delay: '7s', dur: '15s', size: 11 },
    { left: '93%', delay: '11s', dur: '19s', size: 13 },
  ]
  return (
    <div className="float-hearts" aria-hidden="true">
      {hearts.map((h, i) => (
        <span key={i} style={{ left: h.left, animationDelay: h.delay, animationDuration: h.dur }}>
          <Heart size={h.size} fill={i % 2 ? 'var(--pink-soft)' : 'var(--pink)'} />
        </span>
      ))}
    </div>
  )
}
