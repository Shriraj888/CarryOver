export default function FxLayer({ event, arcKey, confettiKey }) {
  return (
    <div className="fx-layer" aria-hidden="true">
      {/* Lightning transfer arc connecting Left Chat -> Right Target */}
      {arcKey > 0 && (
        <svg
          key={arcKey}
          className="transfer-arc"
          viewBox="0 0 400 120"
          preserveAspectRatio="none"
        >
          <path
            className="arc-glow"
            d="M 10 60 C 120 10, 280 110, 390 60"
            fill="none"
          />
          <path
            className="arc-core"
            d="M 10 60 C 120 10, 280 110, 390 60"
            fill="none"
          />
        </svg>
      )}

      {/* Confetti burst on clean handoff */}
      {confettiKey > 0 && (
        <div key={confettiKey} className="confetti-burst">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="confetti-piece"
              style={{
                '--angle': `${(i / 16) * 360}deg`,
                '--dist': `${80 + (i % 4) * 28}px`,
                '--hue': `${[152, 32, 212, 8, 46][i % 5]}`,
              }}
            />
          ))}
        </div>
      )}

      {/* Floating event stamp */}
      {event && (
        <div
          key={event.seq}
          className={`fx-toast mono tone-${event.tone || 'neutral'}`}
        >
          {event.text}
        </div>
      )}
    </div>
  )
}
