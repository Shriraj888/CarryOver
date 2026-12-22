import { Bot, FastForward, Grid3X3, HelpCircle, RotateCcw, Scissors, Star, Volume2, VolumeX } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

export default function HudOverlay({
  hud,
  level,
  sourceId,
  targetId,
  mode,
  ropeBtnPos,
  totalLevels,
  muted,
  scrapSpeed,
  onToggleHint,
  onToggleScrapSpeed,
  onSkipScrapper,
  onSwitchMode,
  onRestart,
  onToggleMute,
  onOpenLevels,
  onChangeTarget,
}) {
  const fromP = AI_PERSONAS[sourceId || level.from] || AI_PERSONAS.claude
  const toP = AI_PERSONAS[targetId || level.to] || AI_PERSONAS.chatgpt
  const isScrap = mode === 'scrap'

  return (
    <div className="ct-hud">
      <div className="ct-hud-row">
        {/* Top-Left: Level, clickable Route, and 3 Live Context Chip Slots */}
        <div className="ct-cluster">
          <span className="ct-lvl-pill">
            {level.id}/{totalLevels}
          </span>
          <button
            type="button"
            className="ct-route-btn"
            onClick={onChangeTarget}
            title="Switch source or target AI"
            aria-label={`Transferring from ${fromP.name} to ${toP.name}. Click to change AI platforms.`}
          >
            <AiLogo id={fromP.id} size={13} color={fromP.body} />
            <span>{fromP.short}</span>
            <span className="ct-route-arrow">→</span>
            <AiLogo id={toP.id} size={13} color={toP.body} />
            <span>{toP.name}</span>
          </button>
          <div className="ct-stars-hud" aria-label={`${hud.chipsCollected} of 3 context chips collected`}>
            {[0, 1, 2].map((i) => {
              const filled = i < hud.chipsCollected
              return (
                <span key={i} className={`ct-star-slot${filled ? ' is-filled' : ''}`}>
                  <Star
                    size={14}
                    strokeWidth={2.6}
                    fill={filled ? '#231C16' : 'transparent'}
                    color={filled ? '#231C16' : '#8B7760'}
                    aria-hidden="true"
                  />
                </span>
              )
            })}
          </div>
        </div>

        {/* Top-Center: Live Scrape -> Carry/Collect -> Inject Pipeline Indicator */}
        <div className="ct-pipeline" aria-live="polite">
          <span className={`ct-pipe-step${hud.pipelineStage === 'scrape' ? ' is-active' : ' is-done'}`}>
            {isScrap ? '1. SCRAPING' : '1. SCRAPE'}
          </span>
          <span className="ct-pipe-sep">→</span>
          <span className={`ct-pipe-step${hud.pipelineStage === 'carry' ? ' is-active' : hud.pipelineStage === 'inject' || hud.pipelineStage === 'done' ? ' is-done' : ''}`}>
            {isScrap ? '2. COLLECT' : '2. con_01'}
          </span>
          <span className="ct-pipe-sep">→</span>
          <span className={`ct-pipe-step${hud.pipelineStage === 'inject' ? ' is-active' : hud.pipelineStage === 'done' ? ' is-done' : ''}`}>
            3. INJECT
          </span>
        </div>

        {/* Top-Right: Approach-specific controls + Restart, Mute, Level Select */}
        <div className="ct-cluster">
          {isScrap ? (
            <>
              <button
                type="button"
                className={`ct-mini-btn${scrapSpeed >= 2 ? ' is-active' : ''}`}
                onClick={onToggleScrapSpeed}
                title="Toggle Scrapper speed"
                aria-label={`Scrapper speed ${scrapSpeed}x`}
              >
                {scrapSpeed}x
              </button>
              <button
                type="button"
                className="ct-icon-btn"
                onClick={onSkipScrapper}
                title="Skip to result"
                aria-label="Skip Scrapper animation to result"
              >
                <FastForward size={16} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`ct-icon-btn${hud.hintVisible ? ' is-active' : ''}`}
              onClick={onToggleHint}
              title="Toggle cut hint (H)"
              aria-label="Toggle cut hint"
            >
              <HelpCircle size={16} strokeWidth={2.5} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="ct-icon-btn"
            onClick={onRestart}
            title={isScrap ? 'Replay Scrapper (R)' : 'Restart level (R)'}
            aria-label="Restart level"
          >
            <RotateCcw size={16} strokeWidth={2.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ct-icon-btn"
            onClick={onToggleMute}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
          >
            {muted ? (
              <VolumeX size={16} strokeWidth={2.5} aria-hidden="true" />
            ) : (
              <Volume2 size={16} strokeWidth={2.5} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="ct-icon-btn"
            onClick={onOpenLevels}
            title="Levels (Esc)"
            aria-label="Open level select"
          >
            <Grid3X3 size={16} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* On-screen Approach Switcher buttons floating right beside the rope! */}
      {hud.phase !== 'win' && (
        <div
          className="ct-rope-dock"
          style={
            ropeBtnPos
              ? { left: `${ropeBtnPos.x}px`, top: `${ropeBtnPos.y}px` }
              : undefined
          }
          role="group"
          aria-label="Transfer approach"
        >
          <span className="ct-rope-dock-label">APPROACH</span>
          <button
            type="button"
            className={`ct-rope-btn${!isScrap ? ' is-active is-trad' : ''}`}
            onClick={() => onSwitchMode('traditional')}
            title="Use Traditional approach: cut the rope manually"
          >
            <Scissors size={14} strokeWidth={2.6} aria-hidden="true" />
            <span>
              <strong>Traditional</strong>
              <small>Cut manually</small>
            </span>
          </button>
          <button
            type="button"
            className={`ct-rope-btn${isScrap ? ' is-active is-scrap' : ''}`}
            onClick={() => onSwitchMode('scrap')}
            title="Use Scrapper approach: auto-collect & inject"
          >
            <Bot size={15} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <strong>Scrapper</strong>
              <small>Auto-inject</small>
            </span>
          </button>
        </div>
      )}

      {/* Contextual mechanic cue pill */}
      <div
        className="ct-tip-wrap"
        style={{
          opacity:
            hud.phase === 'intro_scrape' || hud.phase === 'intro_plot'
              ? 1
              : isScrap
                ? hud.phase === 'win'
                  ? 0
                  : 1
                : hud.showTip
                  ? 1
                  : 0,
        }}
      >
        <span className={`ct-tip-pill${isScrap || hud.phase === 'intro_scrape' || hud.phase === 'intro_plot' ? ' is-scrap' : ''}`}>
          {hud.phase === 'intro_scrape' ? (
            <>
              <strong>1. Scraping {fromP.name} chat:</strong> Extracting context snapshot…
            </>
          ) : hud.phase === 'intro_plot' ? (
            <>
              <strong>2. Plotting context:</strong> Placing ball &amp; chips into the game…
            </>
          ) : isScrap ? (
            <>
              <strong>Scrapper ({hud.scrapStage?.toUpperCase() || 'SCAN'}):</strong> Collecting transfer &amp; injecting into <strong>{toP.name}</strong>…
            </>
          ) : (
            <>
              <strong>Traditional · {level.title}:</strong> {level.subtitle}
            </>
          )}
        </span>
      </div>
    </div>
  )
}
