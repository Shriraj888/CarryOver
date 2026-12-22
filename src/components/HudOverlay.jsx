import { Bot, FastForward, Grid3X3, HelpCircle, RotateCcw, Scissors, Star, Volume2, VolumeX } from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const SOURCE_LIMIT_WARNINGS = {
  claude: { badge: 'CONTEXT FULL', cap: '200K / 200K' },
  chatgpt: { badge: 'LIMIT REACHED', cap: '128K / 128K' },
  gemini: { badge: 'TOKEN CAP HIT', cap: '100% FULL' },
  grok: { badge: '429 RATE LIMIT', cap: '100% FULL' },
  perplexity: { badge: 'THREAD FULL', cap: 'MAX TURNS' },
}

export default function HudOverlay({
  hud,
  level,
  sourceId,
  targetId,
  mode,
  approachPrompt = false,
  ropeBtnPos,
  showMobileAiCards,
  boxTopPx,
  boxBotPx,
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
  const warn = SOURCE_LIMIT_WARNINGS[fromP.id] || SOURCE_LIMIT_WARNINGS.claude
  const isScrap = mode === 'scrap'
  const scrapedDone = (hud.scrapeProgress ?? 0) >= 1
  const injectPct = Math.round((hud.injectProgress ?? 0) * 18)
  const isDone = hud.pipelineStage === 'done'
  const isInj = hud.pipelineStage === 'inject'
  const attached = (hud.injectProgress ?? 0) >= 0.45
  const chips = hud.chipStatuses || []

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
        <div className="ct-cluster ct-hud-controls">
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

      {/* Responsive Source Chat & Target AI cards (shown neatly above & below the box on mobile/portrait!) */}
      {showMobileAiCards && hud.phase !== 'win' && (
        <>
          <div
            className="ct-mob-ai-card is-source"
            style={{ top: `${Math.max(66, Math.round(boxTopPx - 148))}px` }}
            aria-label={`Source chat: ${fromP.name}`}
          >
            <span className="ct-mob-warn-tag mono">! {warn.badge}</span>
            <div className="ct-mob-card-head" style={{ background: fromP.belly, color: fromP.trim }}>
              <span>1 · SOURCE CHAT</span>
              <span className="mono">{warn.cap}</span>
            </div>
            <div className="ct-mob-card-body">
              <div className="ct-mob-id-row">
                <span className="ct-mob-logo" style={{ borderColor: fromP.body }}>
                  <AiLogo id={fromP.id} size={18} color={fromP.body} />
                </span>
                <div className="ct-mob-id-text">
                  <strong>{fromP.name}</strong>
                  <small className="mono">{fromP.domain === 'gemini.google.com' ? 'gemini.google' : fromP.domain}</small>
                </div>
                <span className={`ct-mob-status mono${scrapedDone ? ' is-ok' : ''}`}>
                  {scrapedDone ? '✓ con_01' : 'SCRAPING…'}
                </span>
              </div>
              <div className="ct-mob-meter">
                <span className="ct-mob-meter-fill is-full" style={{ width: '100%' }} />
              </div>
              <div className="ct-mob-chips">
                {chips.map((c) => (
                  <span
                    key={c.id}
                    className={`ct-mob-chip mono${c.collected ? ' is-got' : ''}`}
                    style={c.collected ? { background: c.fill } : undefined}
                  >
                    {c.collected ? `✓ ${c.label}` : `○ ${c.label}`}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            className="ct-mob-ai-card is-target"
            style={{ top: `${Math.round(boxBotPx + 24)}px` }}
            aria-label={`Target AI: ${toP.name}`}
          >
            <span className={`ct-mob-ready-tag mono${isDone ? ' is-done' : isInj ? ' is-inj' : ''}`}>
              {isDone ? '✓ CONTEXT LOADED' : isInj ? 'INJECTING con_01' : 'FRESH WINDOW'}
            </span>
            <div className="ct-mob-card-head" style={{ background: toP.belly, color: toP.trim }}>
              <span>3 · TARGET AI</span>
              <span className="mono">{injectPct}% USED</span>
            </div>
            <div className="ct-mob-card-body">
              <div className="ct-mob-id-row">
                <span className="ct-mob-logo" style={{ borderColor: toP.body }}>
                  <AiLogo id={toP.id} size={18} color={toP.body} />
                </span>
                <div className="ct-mob-id-text">
                  <strong>{toP.name}</strong>
                  <small className="mono">{toP.domain === 'gemini.google.com' ? 'gemini.google' : toP.domain}</small>
                </div>
                <span className={`ct-mob-status mono${attached || isDone ? ' is-ok' : ''}`}>
                  {isDone ? '✓ 200 OK' : attached ? 'con_01.md ✓' : 'READY'}
                </span>
              </div>
              <div className="ct-mob-meter">
                <span className="ct-mob-meter-fill is-target" style={{ width: `${Math.max(attached ? 10 : 0, injectPct)}%` }} />
              </div>
              <div className="ct-mob-chips">
                {chips.map((c) => (
                  <span
                    key={c.id}
                    className={`ct-mob-chip mono${c.collected && isDone ? ' is-done' : c.collected ? ' is-wait' : ''}`}
                  >
                    {c.collected && isDone ? `✓ ${c.label}` : c.collected ? `→ ${c.label}` : `○ ${c.label}`}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Subtle spotlight backdrop when prompting player to choose an approach */}
      {approachPrompt && hud.phase !== 'win' && (
        <div className="ct-approach-scrim" aria-hidden="true" />
      )}

      {/* On-screen Approach Switcher buttons floating right beside the rope! */}
      {hud.phase !== 'win' && (
        <div
          className={`ct-rope-dock${approachPrompt ? ' is-prompt' : ''}`}
          style={
            ropeBtnPos
              ? { left: `${ropeBtnPos.x}px`, top: `${ropeBtnPos.y}px` }
              : undefined
          }
          role="group"
          aria-label="Select the approach to transfer context"
        >
          {approachPrompt && (
            <div className="ct-approach-callout" role="status" aria-live="polite">
              <strong>Select the approach to transfer context</strong>
              <small>Pick one to begin</small>
            </div>
          )}
          <span className="ct-rope-dock-label">APPROACH</span>
          <button
            type="button"
            className={`ct-rope-btn${!approachPrompt && !isScrap ? ' is-active is-trad' : approachPrompt ? ' is-choice-trad' : ''}`}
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
            className={`ct-rope-btn${!approachPrompt && isScrap ? ' is-active is-scrap' : approachPrompt ? ' is-choice-scrap' : ''}`}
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

      {/* Contextual mechanic cue pill (hidden when stacked mobile cards fill the lower band) */}
      <div
        className="ct-tip-wrap"
        style={{
          opacity: showMobileAiCards
            ? 0
            : hud.phase === 'intro_scrape' || hud.phase === 'intro_plot'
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
