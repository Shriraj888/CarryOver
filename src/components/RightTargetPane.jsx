import { useState } from 'react'
import { PLATFORMS, TAG_META } from '../data/shifts.js'
import { getCardTokens, tokensUsed } from '../game/rules.js'
import SavedDrawer from './SavedDrawer.jsx'

export default function RightTargetPane({
  shift,
  cards,
  selected,
  shreddedIds,
  aiStream,
  streamText,
  isStreaming,
  snapshotSaved,
  transferMode,
  briefingPass,
  guillotineActive,
  isLastShift,
  loseReason,
  onDropCard,
  onRemoveCard,
  onClearPacked,
  onSendManual,
  onSetTransferMode,
  onSendSnapshot,
  onRequestHint,
  onAdvance,
}) {
  const [dragOver, setDragOver] = useState(false)
  const target = PLATFORMS[shift.targetPlatform]
  const used = tokensUsed(cards, selected)
  const packedCards = cards.filter((c) => Boolean(selected[c.id]))
  const overLimit = shift.mode === 'manual' && used > shift.budget
  const fillPct =
    shift.mode === 'capture'
      ? snapshotSaved
        ? 62
        : 0
      : Math.min(100, (used / shift.budget) * 100)

  const handleDragOver = (e) => {
    e.preventDefault()
    if (!dragOver) setDragOver(true)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const snap = e.dataTransfer.getData('text/snapshot')
    if (snap && shift.mode === 'capture' && snapshotSaved) {
      onSendSnapshot(transferMode)
      return
    }
    const cardId = e.dataTransfer.getData('text/plain')
    if (cardId) {
      onDropCard(cardId)
    }
  }

  return (
    <section
      className={`pane right-pane${dragOver ? ' is-drag-over' : ''}${guillotineActive ? ' is-guillotine' : ''}`}
      aria-labelledby="right-pane-title"
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="pane-header">
        <div className="platform-chip">
          <span
            className="platform-avatar mono"
            style={{ background: target.color }}
            aria-hidden="true"
          >
            {target.short}
          </span>
          <div>
            <h2 id="right-pane-title" className="platform-name">
              New Chat · {target.name}
            </h2>
            <div className="platform-sub">
              {shift.mode === 'capture'
                ? 'Fresh tab — ready for your saved chat'
                : 'Starts blank — knows nothing about your project yet'}
            </div>
          </div>
        </div>

        <span className="fresh-badge mono">NEW</span>
      </div>

      {/* Plain-English Space Meter */}
      <div className={`token-tube${overLimit ? ' is-over' : ''}`}>
        <div className="token-tube-top">
          <span className="mono">
            {shift.mode === 'capture'
              ? 'One-click transfer'
              : `Space used: ${used} / ${shift.budget}`}
          </span>
          <span className={overLimit ? 'tube-warn' : 'tube-ok'}>
            {shift.mode === 'capture'
              ? snapshotSaved
                ? `${shift.snapshotId} is ready to attach`
                : 'Waiting for Capture'
              : overLimit
                ? `Too big by ${used - shift.budget}! Newest messages will be cut off`
                : `${shift.budget - used} space left`}
          </span>
        </div>
        <div
          className="tube-track"
          role="progressbar"
          aria-label="New chat message space"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={shift.mode === 'capture' ? 100 : shift.budget}
        >
          <div
            className={`tube-fill${overLimit ? ' is-over' : fillPct > 82 ? ' is-warn' : ''}`}
            style={{ width: `${fillPct}%` }}
          />
          {shift.mode === 'manual' && (
            <span className="tube-limit-line" aria-hidden="true" />
          )}
        </div>
        {guillotineActive && (
          <div className="guillotine-blade mono" role="alert">
            ✂ TOO BIG — CUTTING OFF NEWEST MESSAGES
          </div>
        )}
      </div>

      {/* Main Content Area: Capture Saved Drawer OR Manual Drop Zone */}
      <div className="pane-scroll right-scroll">
        {/* Fresh AI clueless greeting */}
        <div className="ai-bubble ai-greeting">
          <span className="ai-speaker mono">{target.name} says</span>
          <p>{target.greeting}</p>
        </div>

        {shift.mode === 'capture' ? (
          snapshotSaved && !aiStream?.ok ? (
            <SavedDrawer
              shift={shift}
              transferMode={transferMode}
              briefingPass={briefingPass}
              onSetTransferMode={onSetTransferMode}
              onSendSnapshot={onSendSnapshot}
              disabled={false}
            />
          ) : !snapshotSaved ? (
            <div className="drop-empty capture-wait">
              <div className="wait-icon" aria-hidden="true">⚡</div>
              <p>
                <strong>Instead of picking messages one by one:</strong>
                <br />
                Click <strong>Capture whole chat → {shift.snapshotId}</strong> at the bottom left.
              </p>
            </div>
          ) : null
        ) : (
          <div className={`drop-zone${packedCards.length > 0 ? ' has-items' : ''}${dragOver ? ' is-hot' : ''}`}>
            {packedCards.length === 0 ? (
              <div className="drop-empty">
                <p className="drop-lead">
                  <strong>Your message to {target.name} is empty</strong>
                </p>
                <p className="drop-hint">
                  Click the green <strong>KEEP</strong> messages on the left to add them here.
                  <br />
                  Skip the <strong>SKIP</strong> ones (old plans &amp; chatter)!
                </p>
              </div>
            ) : (
              <>
                <div className="drop-header">
                  <span>Added to message ({packedCards.length})</span>
                  <button
                    type="button"
                    className="link-clear"
                    onClick={onClearPacked}
                  >
                    Clear all
                  </button>
                </div>
                <div className="packed-chips">
                  {packedCards.map((card) => {
                    const meta = TAG_META[card.tag] || TAG_META.noise
                    const mode = selected[card.id]
                    const tok = getCardTokens(card, mode)
                    const wasCut = shreddedIds.includes(card.id)
                    return (
                      <button
                        key={card.id}
                        type="button"
                        className={`packed-chip tone-${meta.tone}${wasCut ? ' is-cut' : ''}`}
                        onClick={() => onRemoveCard(card.id)}
                        aria-label={`Remove ${card.title} from message`}
                      >
                        <span>
                          {meta.icon} {card.title}
                        </span>
                        <span className="chip-tok mono">
                          {mode === 'compressed' ? '✂ ' : ''}
                          {tok}
                        </span>
                        <span className="chip-x" aria-hidden="true">×</span>
                      </button>
                    )
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Live AI Reply Stream */}
        {aiStream && (
          <div
            className={`ai-bubble ai-reply${aiStream.ok ? ' is-ok' : ' is-fail'}`}
            role="status"
            aria-live="polite"
          >
            <div className="ai-reply-head">
              <span className="ai-speaker mono">
                {aiStream.ok ? `✓ ${target.name} got it!` : `✕ Not quite — ${target.name} got confused`}
              </span>
              {!aiStream.ok && (
                <span className="reply-delta mono is-fail">
                  -{aiStream.patDrop} patience
                </span>
              )}
            </div>
            <p className="ai-stream-text">
              {streamText}
              {isStreaming && <span className="typing-caret" aria-hidden="true" />}
            </p>
            <div className={`ai-verdict${aiStream.ok ? ' is-ok' : ' is-fail'}`}>
              <span>{aiStream.reasonLabel}</span>
              {!aiStream.ok && (
                <button
                  type="button"
                  className="verdict-hint-btn"
                  onClick={onRequestHint}
                >
                  💡 Show me what to fix
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Action Bar */}
      <div className="send-footer">
        {aiStream?.ok || loseReason ? (
          <button
            type="button"
            className="btn-send-primary is-success"
            onClick={onAdvance}
          >
            {loseReason
              ? 'See result →'
              : isLastShift
                ? 'See Summary 🚀'
                : `Next Level →`}
          </button>
        ) : shift.mode === 'manual' ? (
          <button
            type="button"
            className={`btn-send-primary${overLimit ? ' is-danger' : ''}`}
            disabled={packedCards.length === 0 || isStreaming}
            onClick={onSendManual}
          >
            {packedCards.length === 0
              ? 'Add at least 1 message to send'
              : overLimit
                ? `Send anyway to ${target.name} (too big — will cut off newest!)`
                : `Send to ${target.name} →`}
          </button>
        ) : (
          <div className="footer-hint">
            {snapshotSaved
              ? 'Pick a format above and click Attach & send'
              : 'Click "Capture whole chat" on the left to continue'}
          </div>
        )}
      </div>
    </section>
  )
}
