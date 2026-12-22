// Strictly warm letterpress confetti palette (zero blue, purple, violet, cyan, teal).
const CONFETTI_COLORS = ['#D89024', '#F0B857', '#BF3D26', '#56703D', '#FFFBF2', '#B85A34']

export default function FxLayer({ event, arcKey, confettiKey }) {
  return (
    <div className="fx-layer" aria-hidden="true">
      {arcKey > 0 && (
        <svg
          key={arcKey}
          className="transfer-arc"
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
        >
          <path
            className="arc-glow"
            d="M 10 60 C 120 8, 280 112, 390 60"
            fill="none"
          />
          <path
            className="arc-core"
            d="M 10 60 C 120 8, 280 112, 390 60"
            fill="none"
          />
        </svg>
      )}

      {confettiKey > 0 && (
        <div key={confettiKey} className="confetti-burst">
          {Array.from({ length: 18 }).map((_, i) => (
            <span
              key={i}
              className="confetti-piece"
              style={{
                '--angle': `${(i / 18) * 360}deg`,
                '--dist': `${76 + (i % 4) * 30}px`,
                '--color': CONFETTI_COLORS[i % CONFETTI_COLORS.length],
              }}
            />
          ))}
        </div>
      )}

      {event && (
        <div
          key={event.seq}
          className={`fx-stamp tone-${event.tone || 'neutral'}`}
        >
          {event.text}
        </div>
      )}
    </div>
  )
}
