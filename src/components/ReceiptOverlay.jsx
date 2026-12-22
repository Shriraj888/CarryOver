import { ArrowDown, ArrowRight, Bot, Grid3X3, Play, RotateCcw, Scissors, Star } from 'lucide-react'
import { useState } from 'react'
import { AI_PERSONAS, CHIP_META } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

function HandoffBridge({ fromP, toP, chips, collectedTags = [], formatLabel = 'con_01.md', viaScrapper = false }) {
  return (
    <div className="ct-handoff-box">
      <div className="ct-handoff-strip">
        <span className="ct-handoff-node" style={{ background: fromP.belly, borderColor: fromP.body }}>
          <AiLogo id={fromP.id} size={15} color={fromP.body} />
          <strong>{fromP.name}</strong>
          <small>SCRAPED</small>
        </span>
        <span className="ct-handoff-pipe mono">
          <span className="ct-pipe-line" aria-hidden="true" />
          <span className="ct-pipe-pill">{viaScrapper ? 'SCRAPPER' : formatLabel}</span>
          <ArrowRight className="ct-pipe-arrow-r" size={14} strokeWidth={2.8} aria-hidden="true" />
          <ArrowDown className="ct-pipe-arrow-d" size={14} strokeWidth={2.8} aria-hidden="true" />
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
  mode = 'traditional',
  level,
  sourceId,
  targetId,
  chipsCollected,
  collectedTags = [],
  cuts,
  runTime,
  manualStats,
  totalStars,
  maxStars,
  onReplay,
  onTryScrap,
  onTryTraditional,
  onNext,
  onLevels,
}) {
  const [format, setFormat] = useState('md')
  const fromP = AI_PERSONAS[sourceId || level.from] || AI_PERSONAS.claude
  const toP = AI_PERSONAS[targetId || level.to] || AI_PERSONAS.chatgpt
  const isScrap = mode === 'scrap'

  // ── Non-finale completion (either approach can advance freely!) ─────────────
  if (!isFinale) {
    return (
      <div className="ct-modal-bg">
        <div className="ct-card is-compact">
          <div className={`ct-tag ${isScrap ? 'is-scrap-ok' : 'is-ok'}`}>
            {isScrap ? (
              <Bot size={13} strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <Scissors size={13} strokeWidth={2.6} aria-hidden="true" />
            )}
            {isScrap ? 'SCRAPPER APPROACH · INJECTED' : 'TRADITIONAL APPROACH · DELIVERED'}
          </div>
          <h2 className="ct-card-h">
            {isScrap
              ? `Auto-Injected into ${toP.name}!`
              : chipsCollected === 3
                ? 'Flawless Manual Cut!'
                : chipsCollected >= 1
                  ? 'Context Carried!'
                  : 'Made It Across!'}
          </h2>

          {!isScrap && (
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
          )}

          <HandoffBridge
            fromP={fromP}
            toP={toP}
            chips={level.chips || []}
            collectedTags={collectedTags}
            viaScrapper={isScrap}
          />

          {isScrap ? (
            <div className="ct-compare-grid">
              <div className="ct-compare-col">
                <span className="ct-compare-label">
                  <Scissors size={11} strokeWidth={2.6} aria-hidden="true" />
                  TRADITIONAL
                </span>
                {manualStats ? (
                  <>
                    <strong>{manualStats.chips}/3 chips</strong>
                    <small className="mono">
                      {manualStats.cuts} {manualStats.cuts === 1 ? 'cut' : 'cuts'} · {manualStats.time.toFixed(1)}s
                    </small>
                  </>
                ) : (
                  <>
                    <strong>Not tried</strong>
                    <small>Cut manually</small>
                  </>
                )}
              </div>
              <div className="ct-compare-col is-scrap">
                <span className="ct-compare-label">
                  <Bot size={12} strokeWidth={2.6} aria-hidden="true" />
                  SCRAPPER
                </span>
                <strong>{chipsCollected}/3 chips</strong>
                <small className="mono">0 cuts · {runTime.toFixed(1)}s</small>
              </div>
            </div>
          ) : (
            <div className="ct-stat-strip">
              <div><span>CHIPS</span><strong>{chipsCollected}/3</strong></div>
              <div><span>CUTS</span><strong>{cuts}</strong></div>
              <div><span>TIME</span><strong>{runTime.toFixed(1)}s</strong></div>
            </div>
          )}

          <div className="ct-btn-row">
            <button type="button" className="ct-btn ct-btn-paper" onClick={onReplay}>
              <RotateCcw size={15} strokeWidth={2.6} aria-hidden="true" />
              REPLAY
            </button>
            {isScrap ? (
              <button type="button" className="ct-btn ct-btn-paper" onClick={onTryTraditional}>
                <Scissors size={15} strokeWidth={2.5} aria-hidden="true" />
                TRADITIONAL
              </button>
            ) : (
              <button type="button" className="ct-btn ct-btn-brass" onClick={onTryScrap}>
                <Bot size={16} strokeWidth={2.5} aria-hidden="true" />
                SCRAPPER
              </button>
            )}
            <button type="button" className="ct-btn ct-btn-olive" onClick={onNext}>
              NEXT
              <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── Finale Receipt (Level 8) ───────────────────────────────────────────────
  return (
    <div className="ct-modal-bg">
      <div className="ct-card">
        <div className="ct-card-head">
          <span className={`ct-tag ${isScrap ? 'is-scrap-ok' : 'is-ok'}`}>
            {isScrap ? 'SHIPLIST · 200 OK · SCRAPPER APPROACH' : 'SHIPLIST · 200 OK · TRADITIONAL APPROACH'}
          </span>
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
          viaScrapper={isScrap}
        />

        <div className="ct-compare-grid">
          <div className="ct-compare-col">
            <span className="ct-compare-label">
              <Scissors size={11} strokeWidth={2.6} aria-hidden="true" />
              TRADITIONAL
            </span>
            {manualStats ? (
              <>
                <strong>{manualStats.chips}/3 chips</strong>
                <small className="mono">
                  {manualStats.cuts} {manualStats.cuts === 1 ? 'cut' : 'cuts'} · {manualStats.time.toFixed(1)}s
                </small>
              </>
            ) : (
              <>
                <strong>Not tried</strong>
                <small>Cut manually</small>
              </>
            )}
          </div>
          <div className="ct-compare-col is-scrap">
            <span className="ct-compare-label">
              <Bot size={12} strokeWidth={2.6} aria-hidden="true" />
              SCRAPPER
            </span>
            <strong>{isScrap ? `${chipsCollected}/3 chips` : 'Auto-inject'}</strong>
            <small className="mono">
              {isScrap ? `0 cuts · ${runTime.toFixed(1)}s` : 'Click Scrapper'}
            </small>
          </div>
        </div>

        <div className="ct-format-toggle" role="tablist" aria-label="Proposed transfer mode">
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
              <strong>Planned standard transfer:</strong> would attach the saved conversation snapshot as <code>con_01.md</code> including the <strong>full transcript</strong>, kept local in the browser until sent.
            </>
          ) : (
            <>
              <strong>Planned AI handoff option:</strong> would use a user-supplied API key to distill stack, errors, decisions, and next steps into a compact briefing — <strong>summary only</strong> (without the full transcript).
            </>
          )}
        </p>

        <p className="ct-credit">
          <strong>Concept Preview:</strong> We haven&apos;t built the extension or solution yet — this demonstrates our proposed approach for carrying conversations across AI chats.
        </p>

        <div className="ct-btn-row">
          <button type="button" className="ct-btn ct-btn-paper" onClick={onTryTraditional}>
            <Scissors size={16} strokeWidth={2.6} aria-hidden="true" />
            TRADITIONAL
          </button>
          <button type="button" className="ct-btn ct-btn-play" onClick={onTryScrap}>
            <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            SCRAPPER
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
