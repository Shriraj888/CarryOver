import { Fragment } from 'react'
import { Check, Heart, Lightbulb, Volume2, VolumeX, Zap } from 'lucide-react'
import { MAX_PATIENCE } from '../game/rules.js'
import { CarryOverMark } from './DeskIcons.jsx'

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
        aria-label="CarryOver — back to title"
      >
        <CarryOverMark size={28} />
        <span className="brand-name">CarryOver</span>
      </button>

      <nav className="route-track" aria-label="Level route">
        {shifts.map((s, idx) => {
          const isActive = idx === shiftIndex
          const isDone = idx < shiftIndex
          return (
            <Fragment key={s.id}>
              {idx > 0 && (
                <span
                  className={`route-connector${idx <= shiftIndex ? ' is-done' : ''}`}
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                className={`route-node${isActive ? ' is-active' : ''}${isDone ? ' is-done' : ''}${s.mode === 'capture' ? ' is-capture' : ''}`}
                disabled={isActive}
                onClick={() => {
                  if (!isActive) onJumpShift(idx)
                }}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Level ${s.id}: ${s.title}`}
                title={`${s.id}. ${s.title}`}
              >
                {isDone ? (
                  <Check size={15} strokeWidth={2.8} aria-hidden="true" />
                ) : s.mode === 'capture' ? (
                  <Zap size={15} strokeWidth={2.5} aria-hidden="true" />
                ) : (
                  s.id
                )}
              </button>
            </Fragment>
          )
        })}
      </nav>

      <div className="topbar-tools">
        <div
          className={`patience-meter is-${patTone}`}
          role="progressbar"
          aria-label="Patience remaining"
          aria-valuenow={Math.round(patience)}
          aria-valuemin={0}
          aria-valuemax={MAX_PATIENCE}
        >
          <Heart size={15} strokeWidth={2.4} fill="currentColor" className="patience-heart" aria-hidden="true" />
          <div className="patience-bar" aria-hidden="true">
            <div className="patience-fill" style={{ width: `${patiencePct}%` }} />
          </div>
          <span className="patience-val mono">{Math.round(patience)}</span>
        </div>

        <button
          type="button"
          className="tool-btn"
          onClick={onRequestHint}
          aria-label="Show hint for next step"
          title="Hint (H)"
        >
          <Lightbulb size={16} strokeWidth={2.3} aria-hidden="true" />
          <span className="tool-label">Hint</span>
        </button>

        <button
          type="button"
          className="tool-btn is-icon-only"
          onClick={onToggleMute}
          aria-pressed={muted}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Unmute (M)' : 'Mute (M)'}
        >
          {muted ? (
            <VolumeX size={17} strokeWidth={2.3} aria-hidden="true" />
          ) : (
            <Volume2 size={17} strokeWidth={2.3} aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  )
}
