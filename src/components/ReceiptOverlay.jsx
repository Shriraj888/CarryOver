import { ArrowRight, ExternalLink, Grid3X3, Play, RotateCcw, Star } from 'lucide-react'
import { useState } from 'react'
import { AI_PERSONAS, CHIP_META } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

function HandoffBridge({ fromP, toP, chips, collectedTags = [], formatLabel = 'con_01.md' }) {
  return (
    <div className="ct-handoff-box">
      <div className="ct-handoff-strip">
        <span className="ct-handoff-node" style={{ background: fromP.belly, borderColor: fromP.body }}>
          <AiLogo id={fromP.id} size={15} color={fromP.body} />
          <strong>{fromP.name}</strong>
          <small>SCRAPED</small>
        </span>
        <span className="ct-handoff-pipe mono">
          ── {formatLabel} ──▶
        </span>
        <span className="ct-handoff-node" style={{ background: toP.belly, borderColor: toP.body }}>
          <AiLogo id={toP.id} size={15} color={toP.body} />
          <strong>{toP.name}</strong>
          <small>INJECTED</small>
        </span>
      </div>
      <div className="ct-injected-list">
        {chips.map((c) => {
          const meta = CHIP_META[c.tag] || CHIP_META.goal
          const got = collectedTags.includes(c.tag)
          return (
            <span key={c.id} className={`ct-inj-chip${got ? ' is-got' : ''}`}>
              {got ? `✓ ${meta.label}: ${meta.detail}` : `○ ${meta.label}`}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default function ReceiptOverlay({
  isFinale,
  level,
  targetId,
  chipsCollected,
  collectedTags = [],
  cuts,
  runTime,
  totalStars,
  maxStars,
  onReplay,
  onNext,
  onLevels,
}) {
  const [format, setFormat] = useState('md')
  const fromP = AI_PERSONAS[level.from] || AI_PERSONAS.claude
  const toP = AI_PERSONAS[targetId || level.to] || AI_PERSONAS.chatgpt

  if (!isFinale) {
    return (
      <div className="ct-modal-bg">
        <div className="ct-card is-compact">
          <div className="ct-tag is-ok">
            <AiLogo id={toP.id} size={13} color={toP.trim} />
            INJECTED INTO {toP.domain.toUpperCase()}
          </div>
          <h2 className="ct-card-h">
            {chipsCollected === 3 ? 'Flawless Handoff!' : chipsCollected >= 1 ? 'Context Carried!' : 'Made It Across!'}
          </h2>

          <div className="ct-big-stars" aria-label={`${chipsCollected} of 3 context chips earned`}>
            {[0, 1, 2].map((i) => {
              const earned = i < chipsCollected
              return (
                <div
                  key={i}
                  className={`ct-big-star${earned ? ' is-earned' : ''}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <Star
                    size={28}
                    strokeWidth={2.5}
                    fill={earned ? '#231C16' : 'transparent'}
                    color={earned ? '#231C16' : '#8B7760'}
                    aria-hidden="true"
                  />
                </div>
              )
            })}
          </div>

          <HandoffBridge
            fromP={fromP}
            toP={toP}
            chips={level.chips || []}
            collectedTags={collectedTags}
          />

          <div className="ct-stat-strip">
            <div><span>CHIPS</span><strong>{chipsCollected}/3</strong></div>
            <div><span>CUTS</span><strong>{cuts}</strong></div>
            <div><span>TIME</span><strong>{runTime.toFixed(1)}s</strong></div>
          </div>

          <div className="ct-btn-row">
            <button type="button" className="ct-btn ct-btn-paper" onClick={onReplay}>
              <RotateCcw size={16} strokeWidth={2.6} aria-hidden="true" />
              REPLAY
            </button>
            <button type="button" className="ct-btn ct-btn-olive" onClick={onNext}>
              NEXT
              <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ct-modal-bg">
      <div className="ct-card">
        <div className="ct-card-head">
          <span className="ct-tag is-ok">SHIPLIST · 200 OK</span>
          <span className="ct-tag">
            <Star size={13} strokeWidth={2.6} fill="#F2C464" color="#231C16" aria-hidden="true" />
            <span className="mono">{totalStars}/{maxStars}</span>
          </span>
        </div>

        <h2 className="ct-card-h">
          <span className="ct-inline-logo">
            <AiLogo id={toP.id} size={24} color={toP.body} />
          </span>{' '}
          con_01 landed intact in {toP.domain}!
        </h2>

        <HandoffBridge
          fromP={fromP}
          toP={toP}
          chips={level.chips || []}
          collectedTags={collectedTags}
          formatLabel={format === 'md' ? 'con_01.md' : '2-pass'}
        />

        <div className="ct-big-stars" aria-label={`${chipsCollected} of 3 chips on finale`}>
          {[0, 1, 2].map((i) => {
            const earned = i < chipsCollected
            return (
              <div
                key={i}
                className={`ct-big-star${earned ? ' is-earned' : ''}`}
                style={{ animationDelay: `${i * 90}ms` }}
              >
                <Star
                  size={26}
                  strokeWidth={2.5}
                  fill={earned ? '#231C16' : 'transparent'}
                  color={earned ? '#231C16' : '#8B7760'}
                  aria-hidden="true"
                />
              </div>
            )
          })}
        </div>

        <div className="ct-format-toggle" role="tablist" aria-label="Cross Context transfer mode">
          <button
            type="button"
            role="tab"
            aria-selected={format === 'md'}
            className={`ct-fmt-btn${format === 'md' ? ' is-active' : ''}`}
            onClick={() => setFormat('md')}
          >
            Full Markdown (<code>con_01.md</code>)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={format === 'brief'}
            className={`ct-fmt-btn${format === 'brief' ? ' is-active' : ''}`}
            onClick={() => setFormat('brief')}
          >
            2-Pass AI Briefing
          </button>
        </div>

        <p className="ct-format-note">
          {format === 'md' ? (
            <>
              <strong>Standard transfer:</strong> attaches the saved conversation snapshot as <code>con_01.md</code> including the <strong>full transcript</strong> (stays local in the browser until sent).
            </>
          ) : (
            <>
              <strong>Optional AI handoff:</strong> uses your own Gemini API key to distill stack, errors, decisions, and next steps into a compact briefing — <strong>summary only</strong> (does not include the full transcript).
            </>
          )}
        </p>

        <p className="ct-credit">
          <strong>Cross Context</strong> is a browser extension that carries a conversation from one AI chat to another.{' '}
          <a href="https://github.com/Shriraj888/Cross-Context" target="_blank" rel="noreferrer">
            GitHub <ExternalLink size={12} strokeWidth={2.4} aria-hidden="true" />
          </a>
        </p>

        <div className="ct-btn-row">
          <button type="button" className="ct-btn ct-btn-play" onClick={onReplay}>
            <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            REPLAY FINALE
          </button>
          <button type="button" className="ct-btn ct-btn-brass" onClick={onLevels}>
            <Grid3X3 size={16} strokeWidth={2.6} aria-hidden="true" />
            LEVELS
          </button>
        </div>
      </div>
    </div>
  )
}
