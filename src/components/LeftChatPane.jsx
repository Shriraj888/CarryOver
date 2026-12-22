import { Check, Lock, Zap } from 'lucide-react'
import { PLATFORMS } from '../data/shifts.js'
import MessageCard from './MessageCard.jsx'

export default function LeftChatPane({
  shift,
  cards,
  selected,
  shreddedIds,
  hintCardId,
  screen,
  snapshotSaved,
  locked,
  chutePuffing,
  registerSlipRef,
  onToggleCard,
  onToggleCompress,
  onStartCapture,
  onSkipSlam,
  onDragStart,
}) {
  const source = PLATFORMS[shift.sourcePlatform]
  const isSlamming = screen === 'slam'
  const isCapturing = screen === 'capturing'
  const isCaptureMode = shift.mode === 'capture'
  const cardsLocked = Boolean(locked) || isCaptureMode

  return (
    <section
      className={`pane left-pane${isSlamming ? ' is-slamming' : ''}${isCapturing ? ' is-capturing' : ''}`}
      aria-labelledby="left-pane-title"
    >
      <div className="pane-head">
        <div className="station-id">
          <span
            className="station-badge"
            style={{ background: source.color }}
            aria-hidden="true"
          >
            {source.short}
          </span>
          <div className="station-meta">
            <h2 id="left-pane-title" className="station-title">
              {source.name}
            </h2>
            <div className="station-sub">{shift.title}</div>
          </div>
        </div>

        <span className="lock-stamp">
          <Lock size={13} strokeWidth={2.5} aria-hidden="true" />
          Locked
        </span>
      </div>

      <p className="desk-objective">{shift.subtitle}</p>

      {/* Level 3 Brass Pneumatic Chute */}
      {shift.floodCards && !locked && (
        <div className={`chute-banner${chutePuffing ? ' is-puffing' : ''}`}>
          <span className="chute-pipe" aria-hidden="true" />
          <span>
            {chutePuffing
              ? 'Chute rattling — incoming clutter!'
              : 'Inbox chute active — extra clutter drops in'}
          </span>
        </div>
      )}

      {/* Level 4 sibling locked AI desks */}
      {isCaptureMode && shift.lockedTabs && (
        <div className="locked-desks-row" aria-label="Other locked AI desks">
          {shift.lockedTabs.map((id) => {
            const p = PLATFORMS[id]
            return (
              <span key={id} className="locked-desk-item">
                <Lock size={12} strokeWidth={2.4} style={{ color: p.color }} aria-hidden="true" />
                {p.name}
              </span>
            )
          })}
        </div>
      )}

      <div className="pane-body">
        <div className="slip-list">
          {cards.map((card, i) => (
            <MessageCard
              key={card.id}
              card={card}
              index={isCaptureMode ? undefined : i}
              mode={selected[card.id]}
              allowTrim={shift.allowTrim}
              locked={cardsLocked}
              isShredded={shreddedIds.includes(card.id)}
              isHinted={hintCardId === card.id}
              registerSlipRef={registerSlipRef}
              onToggle={onToggleCard}
              onToggleCompress={onToggleCompress}
              onDragStart={onDragStart}
            />
          ))}
        </div>
      </div>

      {/* Golden Capture Scanner Sweep */}
      {isCapturing && (
        <div className="capture-beam-wrap" aria-hidden="true">
          <div className="capture-beam" />
        </div>
      )}

      {/* Iron Rate-Limit Shutter Slam */}
      {isSlamming && (
        <div className="shutter-overlay" role="alert">
          <div className="shutter-plate">
            <div className="shutter-stamp-head">
              <Lock size={20} strokeWidth={2.6} aria-hidden="true" />
              Limit Hit
            </div>
            <div className="shutter-code">
              {shift.openingCode.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
            <button
              type="button"
              className="btn-brass shutter-skip"
              onClick={onSkipSlam}
            >
              Open Desk
            </button>
          </div>
        </div>
      )}

      {/* Level 4 Brass Capture Lever */}
      {isCaptureMode && (
        <div className="capture-bar">
          {snapshotSaved ? (
            <div className="captured-banner">
              <Check size={17} strokeWidth={2.8} aria-hidden="true" />
              Captured full chat as {shift.snapshotId}
            </div>
          ) : (
            <button
              type="button"
              className="btn-brass btn-capture-lever"
              disabled={isCapturing || isSlamming || Boolean(locked)}
              onClick={onStartCapture}
            >
              <Zap size={18} strokeWidth={2.5} aria-hidden="true" />
              {isCapturing ? `Scanning ${shift.snapshotId}...` : `Capture whole chat (${shift.snapshotId})`}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
