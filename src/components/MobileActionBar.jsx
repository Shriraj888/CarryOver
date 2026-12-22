import { ArrowRight, Scissors, Send } from 'lucide-react'
import { PLATFORMS } from '../data/shifts.js'

export default function MobileActionBar({
  shift,
  used,
  packedCount,
  isStreaming,
  resolved,
  loseReason,
  isLastShift,
  onSend,
  onAdvance,
}) {
  const target = PLATFORMS[shift.targetPlatform]
  const overLimit = shift.mode === 'manual' && used > shift.budget

  return (
    <div className="mobile-action-bar" role="region" aria-label="Dispatch controls">
      {resolved ? (
        <button
          type="button"
          className="btn-brass mobile-dispatch"
          style={{ background: 'var(--olive)', color: 'var(--paper)' }}
          onClick={onAdvance}
        >
          {loseReason ? 'See result' : isLastShift ? 'See Receipt' : 'Next Level'}
          <ArrowRight size={16} strokeWidth={2.5} aria-hidden="true" />
        </button>
      ) : (
        <>
          <div className={`mobile-space mono${overLimit ? ' is-over' : ''}`}>
            {used}/{shift.budget}
          </div>
          <button
            type="button"
            className="btn-brass mobile-dispatch"
            style={overLimit ? { background: 'var(--vermilion)', color: 'var(--paper)' } : undefined}
            disabled={packedCount === 0 || isStreaming}
            onClick={onSend}
          >
            {packedCount === 0 ? (
              'Pack a slip'
            ) : overLimit ? (
              <>
                <Scissors size={15} strokeWidth={2.4} aria-hidden="true" />
                Send (overflow)
              </>
            ) : (
              <>
                <Send size={15} strokeWidth={2.4} aria-hidden="true" />
                Send to {target.name}
              </>
            )}
          </button>
        </>
      )}
    </div>
  )
}
