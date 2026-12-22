import { useState } from 'react'
import { AlertTriangle, Check, GripVertical, Scissors, Undo2 } from 'lucide-react'
import { CARD_META } from '../data/shifts.js'
import { SlipIcon } from './DeskIcons.jsx'

function weightPips(tokens) {
  return Math.max(1, Math.min(5, Math.round(tokens / 7)))
}

export default function MessageCard({
  card,
  index,
  mode,
  allowTrim,
  locked = false,
  isShredded,
  isHinted,
  registerSlipRef,
  onToggle,
  onToggleCompress,
  onDragStart,
}) {
  const [dragging, setDragging] = useState(false)
  const meta = CARD_META[card.tag] || CARD_META.noise
  const isPacked = Boolean(mode)
  const isCompressed = mode === 'compressed' && Boolean(card.compressed)
  const tokens = isCompressed ? card.compressed.tokens : card.tokens
  const text = isCompressed ? card.compressed.text : card.text
  const pipCount = weightPips(tokens)

  return (
    <article
      ref={(el) => registerSlipRef?.(card.id, el)}
      className={`slip-card mat-${meta.material}${isPacked ? ' is-packed' : ''}${isShredded ? ' is-shredded' : ''}${isHinted ? ' is-hinted' : ''}${locked ? ' is-locked' : ''}${card.delaySec ? ' is-flood' : ''}${dragging ? ' is-dragging' : ''}`}
      draggable={!locked}
      onDragStart={(e) => {
        if (locked) {
          e.preventDefault()
          return
        }
        setDragging(true)
        e.dataTransfer.setData('text/plain', card.id)
        e.dataTransfer.effectAllowed = 'move'
        onDragStart?.(card.id)
      }}
      onDragEnd={() => setDragging(false)}
    >
      <button
        type="button"
        className="slip-main"
        aria-pressed={isPacked}
        disabled={locked}
        aria-label={`${isPacked ? 'Remove' : 'Pack'} ${card.title}, weight ${tokens}. ${text}`}
        onClick={(e) => onToggle(card.id, e.currentTarget.closest('.slip-card'))}
      >
        <span className="slip-icon-box">
          <SlipIcon name={meta.icon} size={17} strokeWidth={2.2} />
        </span>

        <div className="slip-content">
          <div className="slip-top-line">
            <span className="slip-headline">{card.title}</span>
            {typeof index === 'number' && index < 9 && (
              <span className="slip-hotkey" title={`Key ${index + 1}`}>
                {index + 1}
              </span>
            )}
          </div>
          <p className="slip-text">{text}</p>
          {isCompressed && card.compressed.losesKeyDetail && (
            <p className="slip-cut-warn" role="alert">
              <AlertTriangle size={13} strokeWidth={2.4} aria-hidden="true" />
              Cut: {card.compressed.cutDetail}
            </p>
          )}
        </div>

        <div className="slip-side">
          <div className="weight-blocks" title={`Weight ${tokens}`}>
            {Array.from({ length: pipCount }).map((_, i) => (
              <span key={i} className="weight-pip" aria-hidden="true" />
            ))}
            <span className="weight-num">{tokens}</span>
          </div>
          <span className="slip-status-glyph" aria-hidden="true">
            {isPacked ? (
              <Check size={16} strokeWidth={2.8} />
            ) : !locked ? (
              <GripVertical size={15} strokeWidth={2.2} />
            ) : null}
          </span>
        </div>
      </button>

      {allowTrim && card.compressed && (
        <button
          type="button"
          className={`slip-trim-bar${isCompressed ? ' is-active' : ''}${card.compressed.losesKeyDetail ? ' is-risky' : ''}`}
          disabled={locked}
          aria-pressed={isCompressed}
          onClick={(e) => {
            e.stopPropagation()
            onToggleCompress(card.id, e.currentTarget.closest('.slip-card'))
          }}
        >
          <span className="trim-left">
            {isCompressed ? (
              <>
                <Undo2 size={13} strokeWidth={2.4} aria-hidden="true" />
                Restore full
              </>
            ) : (
              <>
                <Scissors size={13} strokeWidth={2.3} aria-hidden="true" />
                Shorten
              </>
            )}
          </span>
          <span className="mono">
            {isCompressed
              ? `${card.compressed.tokens} -> ${card.tokens}`
              : `-${card.tokens - card.compressed.tokens}`}
          </span>
        </button>
      )}
    </article>
  )
}
