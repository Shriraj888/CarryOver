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

  return (
    <section
      className={`pane left-pane${isSlamming ? ' is-slamming' : ''}${isCapturing ? ' is-capturing' : ''}`}
      aria-labelledby="left-pane-title"
    >
      <div className="pane-header">
        <div className="platform-chip">
          <span
            className="platform-avatar mono"
            style={{ background: source.color }}
            aria-hidden="true"
          >
            {source.short}
          </span>
          <div>
            <h2 id="left-pane-title" className="platform-name">
              Old Chat · {source.name}
            </h2>
            <div className="platform-sub">Locked — you can’t type here anymore</div>
          </div>
        </div>

        <span className="lock-badge mono">🔒 LOCKED</span>
      </div>

      {isCaptureMode && shift.lockedTabs && (
        <div className="dead-tabs-strip" aria-label="Other locked AI tabs">
          {shift.lockedTabs.map((id) => {
            const p = PLATFORMS[id]
            return (
              <span key={id} className="dead-tab mono">
                <span className="dead-tab-dot" style={{ background: p.color }} aria-hidden="true" />
                {p.name}: locked
              </span>
            )
          })}
        </div>
      )}

      <div className="pane-scroll">
        {isSlamming ? (
          <div className="pre-slam-stream mono">
            {shift.openingCode.map((line, i) => (
              <p
                key={line}
                className="stream-line"
                style={{ animationDelay: `${i * 0.25}s` }}
              >
                {line}
              </p>
            ))}
          </div>
        ) : (
          <div className="msg-list">
            {cards.map((card, i) => (
              <MessageCard
                key={card.id}
                card={card}
                index={isCaptureMode ? undefined : i}
                mode={selected[card.id]}
                allowTrim={shift.allowTrim}
                isShredded={shreddedIds.includes(card.id)}
                isHinted={hintCardId === card.id}
                onToggle={onToggleCard}
                onToggleCompress={onToggleCompress}
                onDragStart={onDragStart}
              />
            ))}
          </div>
        )}
      </div>

      {/* Luminous scanline vacuum beam during Capture */}
      {isCapturing && (
        <div className="capture-beam-wrap" aria-hidden="true">
          <div className="capture-beam" />
          <div className="capture-label mono">
            SAVING WHOLE CHAT → {shift.snapshotId}
          </div>
        </div>
      )}

      {/* Rate-limit shutter overlay (with instant skip button for accessibility) */}
      {isSlamming && (
        <div className="rate-limit-shutter" role="alert">
          <div className="shutter-stamp">
            <span className="shutter-title mono">⛔ RATE LIMIT HIT</span>
            <small>This chat is locked. Move your facts to the new chat on the right.</small>
            <button type="button" className="shutter-skip" onClick={onSkipSlam}>
              Got it — start
            </button>
          </div>
        </div>
      )}

      {/* Golden Capture Bar for Level 4 */}
      {isCaptureMode && (
        <div className="capture-bar">
          {snapshotSaved ? (
            <div className="captured-done mono">
              ✓ Saved entire chat as <strong>{shift.snapshotId}</strong>
            </div>
          ) : (
            <button
              type="button"
              className="btn-capture-hero"
              disabled={isCapturing || isSlamming}
              onClick={onStartCapture}
            >
              <span aria-hidden="true">⚡</span>
              {isCapturing
                ? 'Saving chat...'
                : `Capture whole chat → ${shift.snapshotId}`}
            </button>
          )}
        </div>
      )}
    </section>
  )
}
