import { ArrowRight, Play } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const AI_ORDER = ['claude', 'chatgpt', 'gemini', 'grok', 'perplexity']

export default function TargetPickerOverlay({
  level,
  totalLevels,
  sourceId,
  selectedId,
  onSelectSource,
  onSelect,
  onStart,
  onBack,
}) {
  const fromP = AI_PERSONAS[sourceId || level.from] || AI_PERSONAS.claude
  const selectedP = AI_PERSONAS[selectedId] || AI_PERSONAS.chatgpt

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

        <h2 className="ct-card-h" style={{ fontSize: '1.36rem' }}>
          Pick your transfer route
        </h2>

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

        <div className="ct-btn-row" style={{ marginTop: '0.15rem' }}>
          <button type="button" className="ct-btn ct-btn-paper" onClick={onBack}>
            LEVELS
          </button>
          <button type="button" className="ct-btn ct-btn-olive" onClick={onStart}>
            <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            START · {fromP.short.toUpperCase()} → {selectedP.name.toUpperCase()}
            <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
