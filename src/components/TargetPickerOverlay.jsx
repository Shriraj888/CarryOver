import { ArrowRight, Bot, Play, Scissors } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const AI_ORDER = ['claude', 'chatgpt', 'gemini', 'grok', 'perplexity']

export default function TargetPickerOverlay({
  level,
  totalLevels,
  sourceId,
  selectedId,
  mode,
  manualStats,
  onSelectMode,
  onSelectSource,
  onSelect,
  onStart,
  onBack,
}) {
  const fromP = AI_PERSONAS[sourceId || level.from] || AI_PERSONAS.claude
  const selectedP = AI_PERSONAS[selectedId] || AI_PERSONAS.chatgpt
  const isScrap = mode === 'scrap'

  return (
    <div className="ct-picker-bg">
      <div className="ct-picker-card">
        <div className="ct-card-head">
          <span className="ct-tag">
            LVL {level.id}/{totalLevels} · {level.title.toUpperCase()}
          </span>
          <span className="ct-picker-from">
            <AiLogo id={fromP.id} size={13} color={fromP.body} />
            <strong>{fromP.name}</strong>
            <span className="ct-route-arrow">→</span>
            <AiLogo id={selectedP.id} size={13} color={selectedP.body} />
            <strong>{selectedP.name}</strong>
          </span>
        </div>

        {/* Two-part level preview switcher */}
        <div className="ct-mode-tabs" role="tablist" aria-label="Level transfer mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isScrap}
            className={`ct-mode-tab${!isScrap ? ' is-active is-trad' : ''}`}
            onClick={() => onSelectMode('traditional')}
          >
            <Scissors size={15} strokeWidth={2.6} aria-hidden="true" />
            <span>
              <strong>Part 1 · Traditional</strong>
              <small>Cut the rope manually</small>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isScrap}
            className={`ct-mode-tab${isScrap ? ' is-active is-scrap' : ''}`}
            onClick={() => onSelectMode('scrap')}
          >
            <Bot size={16} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <strong>Part 2 · Scrap-Based</strong>
              <small>Collect &amp; inject automatically</small>
            </span>
          </button>
        </div>

        {/* Explicit preview banner describing the upcoming part */}
        <div className={`ct-mode-preview${isScrap ? ' is-scrap' : ' is-trad'}`}>
          <div className="ct-mode-preview-icon" aria-hidden="true">
            {isScrap ? <Bot size={20} strokeWidth={2.4} /> : <Scissors size={19} strokeWidth={2.6} />}
          </div>
          <div className="ct-mode-preview-copy">
            <strong>
              {isScrap
                ? 'Scrap-Based Transfer Preview'
                : 'Traditional Level Preview'}
            </strong>
            <p>
              {isScrap ? (
                <>
                  The <strong>Scrapper</strong> collects the <strong>{fromP.name}</strong> transfer &amp; chips, then <strong>injects</strong> <code>con_01.md</code> into <strong>{selectedP.name}</strong>.
                </>
              ) : (
                <>
                  Now play the <strong>traditional level</strong> where you <strong>cut the rope manually</strong> to swing the <strong>{fromP.name}</strong> ball into <strong>{selectedP.name}</strong>.
                </>
              )}
            </p>
            {isScrap && manualStats && (
              <div className="ct-prev-manual mono">
                Part 1 Manual: {manualStats.chips}/3 chips · {manualStats.cuts}{' '}
                {manualStats.cuts === 1 ? 'cut' : 'cuts'} · {manualStats.time.toFixed(1)}s
              </div>
            )}
          </div>
        </div>

        {/* FROM (Source AI — becomes the swinging ball logo!) */}
        <div className="ct-picker-section">
          <span className="ct-picker-label">FROM · Source AI (ball logo)</span>
          <div className="ct-ai-row" role="radiogroup" aria-label="Choose source AI">
            {AI_ORDER.map((id) => {
              const p = AI_PERSONAS[id]
              const active = fromP.id === id
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`ct-ai-pill${active ? ' is-selected' : ''}`}
                  style={{ '--ai-body': p.body, '--ai-belly': p.belly, '--ai-trim': p.trim }}
                  onClick={() => onSelectSource(id)}
                >
                  <span className="ct-ai-pill-dot">
                    <AiLogo id={id} size={15} color={p.body} />
                  </span>
                  <span>{p.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* TO (Target AI — receiver character!) */}
        <div className="ct-picker-section">
          <span className="ct-picker-label">TO · Target AI (receiver)</span>
          <div className="ct-ai-row" role="radiogroup" aria-label="Choose target AI">
            {AI_ORDER.map((id) => {
              const p = AI_PERSONAS[id]
              const active = selectedId === id
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`ct-ai-pill${active ? ' is-selected' : ''}`}
                  style={{ '--ai-body': p.body, '--ai-belly': p.belly, '--ai-trim': p.trim }}
                  onClick={() => onSelect(id)}
                >
                  <span className="ct-ai-pill-dot">
                    <AiLogo id={id} size={15} color={p.body} />
                  </span>
                  <span>{p.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="ct-btn-row" style={{ marginTop: '0.1rem' }}>
          <button type="button" className="ct-btn ct-btn-paper" onClick={onBack}>
            LEVELS
          </button>
          <button
            type="button"
            className={`ct-btn ${isScrap ? 'ct-btn-brass' : 'ct-btn-olive'}`}
            onClick={onStart}
          >
            <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            {isScrap
              ? `RUN SCRAPPER → ${selectedP.name.toUpperCase()}`
              : `PLAY PART 1 · ${fromP.short.toUpperCase()} → ${selectedP.name.toUpperCase()}`}
            <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
