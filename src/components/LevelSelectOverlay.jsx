import { ArrowLeft, Lock, Star, Unlock } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import { countTotalStars, isLevelUnlocked } from '../game/storage.js'
import AiLogo from './AiLogo.jsx'

export default function LevelSelectOverlay({
  levels,
  progress,
  onSelectLevel,
  onToggleUnlockAll,
  onBack,
}) {
  const totalStars = countTotalStars(progress, levels.length)
  const maxStars = levels.length * 3

  return (
    <div className="ct-modal-bg">
      <div className="ct-card">
        <div className="ct-card-head">
          <button type="button" className="ct-btn ct-btn-paper" style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }} onClick={onBack}>
            <ArrowLeft size={15} strokeWidth={2.6} aria-hidden="true" />
            TITLE
          </button>
          <h2 className="ct-card-h" style={{ fontSize: '1.45rem' }}>Session Handoff Box</h2>
          <span className="ct-tag">
            <Star size={13} strokeWidth={2.6} fill="#F2C464" color="#231C16" aria-hidden="true" />
            <span className="mono">{totalStars}/{maxStars}</span>
          </span>
        </div>

        <div className="ct-level-grid">
          {levels.map((lv, idx) => {
            const unlocked = isLevelUnlocked(progress, idx, levels)
            const earned = Math.min(3, Math.max(0, Number(progress.stars?.[lv.id] || 0)))
            const scrapCleared = Boolean(progress.scrapDone?.[lv.id])
            const fromP = AI_PERSONAS[lv.from] || AI_PERSONAS.claude
            const toP = AI_PERSONAS[lv.to] || AI_PERSONAS.chatgpt

            return (
              <button
                key={lv.id}
                type="button"
                className={`ct-lvl-tile${earned >= 1 ? ' is-done' : ''}`}
                disabled={!unlocked}
                onClick={() => onSelectLevel(idx)}
                aria-label={`Level ${lv.id}: ${lv.title}${unlocked ? `, ${earned} of 3 stars` : ', locked'}`}
              >
                <span className="ct-lvl-num">
                  {unlocked ? lv.id : <Lock size={22} strokeWidth={2.6} aria-hidden="true" />}
                </span>
                <span className="ct-lvl-title">{lv.title}</span>
                <span className="ct-lvl-route">
                  <AiLogo id={fromP.id} size={11} color={fromP.body} />
                  <span>→</span>
                  <AiLogo id={toP.id} size={11} color={toP.body} />
                </span>
                <span className="ct-tile-stars" aria-hidden="true">
                  {[0, 1, 2].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      strokeWidth={2.5}
                      fill={s < earned ? '#D89024' : 'transparent'}
                      color={s < earned ? '#231C16' : '#8B7760'}
                    />
                  ))}
                </span>
                {unlocked && scrapCleared && (
                  <span className="ct-tile-scrap mono">SCRAP ✓</span>
                )}
              </button>
            )
          })}
        </div>

        <div className="ct-card-head" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            className={`ct-demo-toggle${progress.unlockedAll ? ' is-on' : ''}`}
            onClick={onToggleUnlockAll}
          >
            {progress.unlockedAll ? (
              <Unlock size={13} strokeWidth={2.6} aria-hidden="true" />
            ) : (
              <Lock size={13} strokeWidth={2.6} aria-hidden="true" />
            )}
            {progress.unlockedAll ? 'All Levels Unlocked (Demo Mode ON)' : 'Unlock All (Demo)'}
          </button>
        </div>
      </div>
    </div>
  )
}
