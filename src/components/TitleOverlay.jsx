import { Grid3X3, Play, Scissors, Star } from 'lucide-react'

export default function TitleOverlay({ totalStars = 0, maxStars = 24, onPlay, onOpenLevels }) {
  return (
    <div className="ct-title-layer">
      <div className="ct-title-top">
        <div className="ct-badge">
          <Scissors size={13} strokeWidth={2.8} aria-hidden="true" />
          CARRYOVER · CUT THE CONTEXT
        </div>
        <h1 className="ct-logo">CarryOver</h1>
        <p className="ct-sub">Part 1: Cut ropes manually · Part 2: Scrapper collects &amp; injects.</p>
      </div>

      <div className="ct-title-bottom">
        <div className="ct-title-actions">
          <button type="button" className="ct-btn ct-btn-play" onClick={onPlay}>
            <Play size={19} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
            PLAY
          </button>
          <button type="button" className="ct-btn ct-btn-brass" onClick={onOpenLevels}>
            <Grid3X3 size={18} strokeWidth={2.5} aria-hidden="true" />
            LEVELS
            <span className="mono" style={{ fontSize: '0.8rem', opacity: 0.85 }}>
              {totalStars}/{maxStars}
            </span>
          </button>
        </div>
        <div className="ct-title-hint">
          <Star size={12} strokeWidth={2.6} fill="#F2C464" color="#231C16" aria-hidden="true" />
          Tip: Swipe right across the twine above to drop straight in!
        </div>
      </div>
    </div>
  )
}
