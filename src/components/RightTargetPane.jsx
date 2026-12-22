import { useState } from 'react'
import { ArrowRight, Rocket, Scissors, Send, Zap } from 'lucide-react'
import { PLATFORMS } from '../data/shifts.js'
import { tokensUsed } from '../game/rules.js'
import AppPreview from './AppPreview.jsx'
import BotMascot from './BotMascot.jsx'
import CarryCase from './CarryCase.jsx'
import SavedDrawer from './SavedDrawer.jsx'

function deriveBotMood({ aiStream, previewState, hint, snapshotSaved, isStreaming }) {
  if (aiStream?.ok) return 'happy'
  if (aiStream && !aiStream.ok) {
    if (previewState === 'truncated') return 'shocked'
    if (previewState === 'restarted_loop') return 'dizzy'
    if (previewState === 'wrong_stack') return 'wrongStack'
    if (previewState === 'reverted_firebase') return 'rewinding'
    return 'confused'
  }
  if (isStreaming || hint) return 'thinking'
  if (snapshotSaved) return 'happy'
  return 'idle'
}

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
  previewState,
  buildPct,
  hint,
  guillotineActive,
  isBouncing,
  isLastShift,
  loseReason,
  caseRef,
  folioRef,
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
  const resolved = Boolean(aiStream?.ok || loseReason)
  const used = tokensUsed(cards, selected)
  const packedCount = cards.filter((c) => Boolean(selected[c.id])).length
  const overLimit = shift.mode === 'manual' && used > shift.budget

  const mood = deriveBotMood({ aiStream, previewState, hint, snapshotSaved, isStreaming })

  let speechTone = 'neutral'
  let speechHead = target.name
  let speechText = target.greeting
  let speechReason = null
  let speechDrop = 0

  if (aiStream) {
    speechTone = aiStream.ok ? 'ok' : 'fail'
    speechHead = aiStream.ok ? `${target.name} got it` : `${target.name} is confused`
    speechText = streamText || aiStream.text
    speechReason = aiStream.reasonLabel
    speechDrop = aiStream.ok ? 0 : aiStream.patDrop || 0
  } else if (hint?.text) {
    speechTone = 'hint'
    speechHead = 'Desk Hint'
    speechText = hint.text
  }

  const handleDragOver = (e) => {
    if (resolved) return
    e.preventDefault()
    if (!dragOver) setDragOver(true)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    if (resolved) return
    const snap = e.dataTransfer.getData('text/snapshot')
    if (snap && shift.mode === 'capture' && snapshotSaved) {
      onSendSnapshot(transferMode)
      return
    }
    const cardId = e.dataTransfer.getData('text/plain')
    if (cardId) onDropCard(cardId)
  }

  return (
    <section
      className="pane right-pane"
      aria-labelledby="right-pane-title"
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
    >
      <div className="pane-head">
        <div className="station-id">
          <span
            className="station-badge"
            style={{ background: target.color }}
            aria-hidden="true"
          >
            {target.short}
          </span>
          <div className="station-meta">
            <h2 id="right-pane-title" className="station-title">
              {target.name}
            </h2>
            <div className="station-sub">
              {shift.mode === 'capture' ? 'Ready for your saved folio' : 'Fresh desk — zero prior memory'}
            </div>
          </div>
        </div>
      </div>

      {/* Expressive Desk Bot + Compact ShipList Monitor */}
      <div className="bot-stage">
        <BotMascot
          platform={target}
          mood={mood}
          tone={speechTone}
          headline={speechHead}
          text={speechText}
          patDrop={speechDrop}
          reasonLabel={speechReason}
          isStreaming={isStreaming}
          onAskHint={onRequestHint}
        />
        <AppPreview shift={shift} previewState={previewState} buildPct={buildPct} />
      </div>

      {/* Carry Case (Levels 1-3) OR Stitched Folio Dock (Level 4) */}
      <div className="case-area">
        {shift.mode === 'capture' ? (
          snapshotSaved ? (
            <SavedDrawer
              shift={shift}
              transferMode={transferMode}
              briefingPass={briefingPass}
              onSetTransferMode={onSetTransferMode}
              disabled={resolved}
              folioRef={folioRef}
            />
          ) : (
            <div className="folio-wait" ref={folioRef}>
              <Zap size={32} strokeWidth={2} style={{ color: 'var(--bronze)' }} aria-hidden="true" />
              <strong>Skip sorting by hand</strong>
              <span>Hit the Capture lever on the left desk to pack the entire chat at once.</span>
            </div>
          )
        ) : (
          <CarryCase
            shift={shift}
            cards={cards}
            selected={selected}
            shreddedIds={shreddedIds}
            dragOver={dragOver}
            isBouncing={isBouncing}
            guillotineActive={guillotineActive}
            resolved={resolved}
            caseRef={caseRef}
            onRemoveCard={onRemoveCard}
            onClearPacked={onClearPacked}
          />
        )}
      </div>

      {/* Always-visible chunky physical Dispatch Lever */}
      <div className="dispatch-footer">
        {resolved ? (
          <button
            type="button"
            className="btn-brass btn-dispatch is-success"
            onClick={onAdvance}
          >
            {loseReason ? (
              <>
                See result <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
              </>
            ) : isLastShift ? (
              <>
                <Rocket size={17} strokeWidth={2.4} aria-hidden="true" />
                See Receipt
              </>
            ) : (
              <>
                Next Level <ArrowRight size={17} strokeWidth={2.5} aria-hidden="true" />
              </>
            )}
          </button>
        ) : shift.mode === 'capture' ? (
          snapshotSaved ? (
            <button
              type="button"
              className="btn-brass btn-dispatch"
              disabled={transferMode === 'briefing' && briefingPass < 2}
              onClick={() => onSendSnapshot(transferMode)}
            >
              <Send size={16} strokeWidth={2.4} aria-hidden="true" />
              {transferMode === 'briefing'
                ? `Send Briefing to ${target.name}`
                : `Attach ${shift.snapshotId}.md & Send`}
            </button>
          ) : (
            <div className="dispatch-hint">
              Press Capture on the left (or hit C)
            </div>
          )
        ) : (
          <button
            type="button"
            className={`btn-brass btn-dispatch${overLimit ? ' is-danger' : ''}`}
            disabled={packedCount === 0 || isStreaming}
            onClick={onSendManual}
          >
            {packedCount === 0 ? (
              'Pack at least 1 slip'
            ) : overLimit ? (
              <>
                <Scissors size={16} strokeWidth={2.4} aria-hidden="true" />
                Send anyway (cuts newest slips)
              </>
            ) : (
              <>
                <Send size={16} strokeWidth={2.4} aria-hidden="true" />
                Dispatch to {target.name}
              </>
            )}
          </button>
        )}
      </div>
    </section>
  )
}
