import { Briefcase, Cog, PackageOpen, Scissors, Trash2, X } from 'lucide-react'
import { CARD_META } from '../data/shifts.js'
import { getCardTokens, tokensUsed } from '../game/rules.js'
import { SlipIcon } from './DeskIcons.jsx'

export default function CarryCase({
  shift,
  cards,
  selected,
  shreddedIds,
  dragOver,
  isBouncing,
  guillotineActive,
  resolved,
  caseRef,
  onRemoveCard,
  onClearPacked,
}) {
  const used = tokensUsed(cards, selected)
  const packedCards = cards.filter((c) => Boolean(selected[c.id]))
  const overLimit = used > shift.budget
  const fillPct = Math.min(100, (used / shift.budget) * 100)
  const warn = !overLimit && fillPct > 82

  return (
    <div
      ref={caseRef}
      className={`carry-case${dragOver ? ' is-hot' : ''}${isBouncing ? ' is-bounce' : ''}${overLimit ? ' is-over' : ''}`}
    >
      {/* Hinged Brass Lid */}
      <div className="case-lid">
        <span className="case-lid-label">
          <Briefcase size={15} strokeWidth={2.3} aria-hidden="true" />
          Carry Case
        </span>
        <span className="case-clasp">
          {used} / {shift.budget}
        </span>
      </div>

      {/* Block-fill brass gauge */}
      <div className="case-gauge-wrap">
        <div
          className="case-gauge"
          role="progressbar"
          aria-label="Carry Case capacity"
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={shift.budget}
        >
          <div
            className={`case-gauge-fill${overLimit ? ' is-over' : warn ? ' is-warn' : ''}`}
            style={{ width: `${fillPct}%` }}
          />
        </div>
      </div>

      {/* Felt-lined interior tray */}
      <div className="case-interior">
        {packedCards.length === 0 ? (
          <div className="case-empty">
            <PackageOpen size={28} strokeWidth={1.8} className="case-empty-icon" aria-hidden="true" />
            <strong>Drop key slips here</strong>
            <span>Click or drag from the left tape</span>
          </div>
        ) : (
          <>
            <div className="case-tray-head">
              <span>Packed ({packedCards.length})</span>
              <button
                type="button"
                className="case-clear-btn"
                disabled={resolved}
                onClick={onClearPacked}
              >
                <Trash2 size={13} strokeWidth={2.2} aria-hidden="true" />
                Empty
              </button>
            </div>
            <div className="spine-grid">
              {packedCards.map((card) => {
                const meta = CARD_META[card.tag] || CARD_META.noise
                const mode = selected[card.id]
                const tok = getCardTokens(card, mode)
                const wasCut = shreddedIds.includes(card.id)
                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`packed-spine mat-${meta.material}${wasCut ? ' is-cut' : ''}`}
                    disabled={resolved}
                    onClick={(e) => onRemoveCard(card.id, e.currentTarget)}
                    aria-label={`Remove ${card.title}`}
                  >
                    <SlipIcon name={meta.icon} size={14} strokeWidth={2.3} />
                    <span>{card.title}</span>
                    <span className="spine-wt">
                      {mode === 'compressed' && <Scissors size={11} strokeWidth={2.4} aria-hidden="true" />}
                      {tok}
                    </span>
                    <X size={13} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* Rotating Brass Shredder Lip */}
      <div
        className={`shredder-lip${overLimit || guillotineActive ? ' is-armed' : ''}${guillotineActive ? ' is-chopping' : ''}`}
        role={overLimit ? 'alert' : undefined}
      >
        <span className="shredder-gear">
          <Cog size={14} strokeWidth={2.4} className="gear-spin" aria-hidden="true" />
          {guillotineActive
            ? 'Shredding newest!'
            : overLimit
              ? `Overflow +${used - shift.budget}`
              : 'Shredder idle'}
        </span>
        <span className="mono">{overLimit ? 'cuts bottom' : `${shift.budget - used} free`}</span>
      </div>
    </div>
  )
}
