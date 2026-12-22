import { MAX_PATIENCE } from '../game/rules.js'

export default function TopBar({
  shifts,
  shiftIndex,
  patience,
  muted,
  onToggleMute,
  onRequestHint,
  onJumpShift,
  onGoTitle,
}) {
  const patiencePct = Math.max(0, Math.min(100, (patience / MAX_PATIENCE) * 100))
  const patTone = patience <= 30 ? 'danger' : patience <= 60 ? 'warn' : 'ok'

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand-mark"
        onClick={onGoTitle}
        aria-label="CarryOver — return to title screen"
      >
        <span className="brand-dot" aria-hidden="true" />
        <span className="brand-name">CarryOver</span>
      </button>

      <nav className="shift-switcher" aria-label="Choose level">
        <span className="topbar-label mono" aria-hidden="true">
          Level
        </span>
        {shifts.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className={`shift-pip${idx === shiftIndex ? ' is-active' : ''}${idx < shiftIndex ? ' is-done' : ''}${s.mode === 'capture' ? ' is-capture' : ''}`}
            onClick={() => onJumpShift(idx)}
            aria-current={idx === shiftIndex ? 'step' : undefined}
            aria-label={`Level ${s.id}: ${s.title}`}
            title={`Level ${s.id}: ${s.title}`}
          >
            {s.mode === 'capture' ? '⚡4' : s.id}
          </button>
        ))}
      </nav>

      <button
        type="button"
        className="hint-btn"
        onClick={onRequestHint}
        aria-label="Show a helpful hint for the next step"
      >
        <span aria-hidden="true">💡</span> Hint
      </button>

      <div
        className={`patience-pill is-${patTone}`}
        role="progressbar"
        aria-label="Patience remaining"
        aria-valuenow={Math.round(patience)}
        aria-valuemin={0}
        aria-valuemax={MAX_PATIENCE}
      >
        <span className="patience-label mono">Patience</span>
        <div className="patience-track" aria-hidden="true">
          <div className="patience-fill" style={{ width: `${patiencePct}%` }} />
        </div>
        <span className="patience-val mono">{Math.round(patience)}</span>
      </div>

      <button
        type="button"
        className="mute-btn"
        onClick={onToggleMute}
        aria-pressed={muted}
        aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
        title={muted ? 'Unmute (M)' : 'Mute (M)'}
      >
        <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
        <span className="sr-only">{muted ? 'Sound off' : 'Sound on'}</span>
      </button>
    </header>
  )
}
