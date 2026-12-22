import { TAG_META } from '../data/shifts.js'

export default function MessageCard({
  card,
  index,
  mode,
  allowTrim,
  isShredded,
  isHinted,
  onToggle,
  onToggleCompress,
  onDragStart,
}) {
  const meta = TAG_META[card.tag] || TAG_META.noise
  const isPacked = Boolean(mode)
  const isCompressed = mode === 'compressed' && Boolean(card.compressed)
  const tokens = isCompressed ? card.compressed.tokens : card.tokens
  const text = isCompressed ? card.compressed.text : card.text

  return (
    <article
      className={`msg-card tone-${meta.tone}${isPacked ? ' is-packed' : ''}${isShredded ? ' is-shredded' : ''}${isHinted ? ' is-hinted' : ''}${card.delaySec ? ' is-flood' : ''}`}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', card.id)
        e.dataTransfer.effectAllowed = 'move'
        onDragStart?.(card.id)
      }}
    >
      <button
        type="button"
        className="msg-card-main"
        aria-pressed={isPacked}
        aria-label={`${isPacked ? 'Remove' : 'Add'} ${card.title} (${tokens} size). ${text}`}
        onClick={() => onToggle(card.id)}
      >
        <div className="msg-card-top">
          <span className={`msg-tag tone-${meta.tone} mono`}>
            <span aria-hidden="true">{meta.icon}</span> {meta.label}
          </span>
          {typeof index === 'number' && index < 9 && (
            <span className="msg-key mono" title={`Shortcut key ${index + 1}`}>
              {index + 1}
            </span>
          )}
          <span className="msg-tok mono" title="Message size (tokens)">
            {isCompressed ? (
              <>
                <strong>{tokens}</strong>
                <s>{card.tokens}</s> size
              </>
            ) : (
              <>
                <strong>{tokens}</strong> size
              </>
            )}
          </span>
        </div>

        <p className="msg-text">
          <strong className="msg-title">{card.title}:</strong> {text}
        </p>

        {isCompressed && card.compressed.losesKeyDetail && (
          <p className="msg-cut-warning mono" role="alert">
            ⚠️ Careful — shortening removed: <span>{card.compressed.cutDetail}</span>
          </p>
        )}

        <div className="msg-card-foot">
          <span className="msg-action-label">
            {isShredded
              ? '✂ Cut off because the message was too big'
              : isPacked
                ? '✓ Added to new chat (click to remove)'
                : '+ Click to add'}
          </span>
          {isHinted && (
            <span className="hint-pill mono">💡 Hint</span>
          )}
        </div>
      </button>

      {allowTrim && card.compressed && (
        <button
          type="button"
          className={`trim-chip mono${isCompressed ? ' is-active' : ''}${card.compressed.losesKeyDetail ? ' is-risky' : ''}`}
          aria-pressed={isCompressed}
          aria-label={
            isCompressed
              ? `Show full version of ${card.title}`
              : `Shorten ${card.title} from size ${card.tokens} to ${card.compressed.tokens}`
          }
          onClick={(e) => {
            e.stopPropagation()
            onToggleCompress(card.id)
          }}
        >
          {isCompressed
            ? `↩ Use full message (size ${card.tokens})`
            : `✂ Shorten message (save ${card.tokens - card.compressed.tokens})`}
        </button>
      )}
    </article>
  )
}
