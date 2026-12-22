import { ArrowRight, Play } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const AI_ORDER = ['claude', 'chatgpt', 'gemini', 'grok', 'perplexity']

export default function TargetPickerOverlay({
  level,
  totalLevels,
  selectedId,
  onSelect,
  onStart,
  onBack,
}) {
  const fromP = AI_PERSONAS[level.from] || AI_PERSONAS.claude
  const selectedP = AI_PERSONAS[selectedId] || AI_PERSONAS.chatgpt

  return (
    <div className="ct-picker-bg">
      <div className="ct-picker-card">
        <div className="ct-card-head">
          <span className="ct-tag">
            LVL {level.id}/{totalLevels} · {level.title.toUpperCase()}
          </span>
          <span className="ct-picker-from">
            FROM <AiLogo id={fromP.id} size={14} color={fromP.body} /> <strong>{fromP.name}</strong>
          </span>
        </div>

        <h2 className="ct-card-h" style={{ fontSize: '1.42rem' }}>
          Where should we transfer <code>context</code>?
        </h2>

        <div className="ct-ai-grid" role="radiogroup" aria-label="Choose target AI">
          {AI_ORDER.map((id) => {
            const p = AI_PERSONAS[id]
            const active = selectedId === id
            const isSame = id === level.from
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                className={`ct-ai-tile${active ? ' is-selected' : ''}`}
                style={{ '--ai-body': p.body, '--ai-belly': p.belly, '--ai-trim': p.trim }}
                onClick={() => onSelect(id)}
              >
                <span className="ct-ai-medal">
                  <AiLogo id={id} size={30} color={p.body} />
                </span>
                <span className="ct-ai-name">{p.name}</span>
                <span className="ct-ai-domain">{isSame ? 'same chat' : p.domain}</span>
              </button>
            )
          })}
        </div>

        <div className="ct-btn-row" style={{ marginTop: '0.15rem' }}>
          <button type="button" className="ct-btn ct-btn-paper" onClick={onBack}>
            LEVELS
          </button>
          <button type="button" className="ct-btn ct-btn-olive" onClick={onStart}>
            <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            TRANSFER TO {selectedP.name.toUpperCase()}
            <ArrowRight size={16} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
