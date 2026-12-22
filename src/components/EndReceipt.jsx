export default function EndReceipt({
  didWin,
  patience,
  stats,
  onRestart,
  onRetryShift,
  onJumpShift,
}) {
  if (!didWin) {
    return (
      <main className="end-stage">
        <section className="receipt-card is-lose" aria-labelledby="end-heading">
          <span className="receipt-eyebrow mono is-danger">
            OUT OF PATIENCE
          </span>
          <h1 id="end-heading" className="receipt-title">
            You got tired of repeating yourself.
          </h1>
          <p className="receipt-lead">
            Every confused reply drained patience. Try using the <strong>Hint</strong> button, skipping old plans, or jumping straight to Level 4 to see the one-click handoff.
          </p>

          <div className="receipt-actions">
            <button type="button" className="btn-hero" onClick={onRetryShift}>
              ↺ Retry This Level
            </button>
            <button
              type="button"
              className="btn-hero-ghost"
              onClick={() => onJumpShift(3)}
            >
              ⚡ Try One-Click Demo (Level 4)
            </button>
            <button type="button" className="btn-link-subtle" onClick={onRestart}>
              Back to title
            </button>
          </div>
        </section>
      </main>
    )
  }

  const manualTimeText = stats.skippedManual
    ? 'Skipped'
    : `${Math.max(1, Math.round(stats.manualSeconds))}s`

  return (
    <main className="end-stage">
      <section className="receipt-card is-win" aria-labelledby="end-heading">
        <div className="receipt-stamp mono">🚀 ALL 4 LEVELS COMPLETE</div>
        <h1 id="end-heading" className="receipt-title">
          See the difference?
        </h1>

        <div className="compare-grid">
          <div className="compare-col is-manual">
            <div className="compare-head mono">LEVELS 1–3 · DOING IT BY HAND</div>
            <ul className="compare-list">
              <li>
                <span>Time spent sorting</span>
                <strong className="mono">{manualTimeText}</strong>
              </li>
              <li>
                <span>Clicks / drags</span>
                <strong className="mono">{stats.skippedManual ? '—' : stats.cardsTouched}</strong>
              </li>
              <li>
                <span>Confused AI replies</span>
                <strong className="mono">{stats.skippedManual ? '—' : stats.failedSends}</strong>
              </li>
              <li>
                <span>Extra chatter sent</span>
                <strong className="mono">{stats.skippedManual ? '—' : stats.fluffTokensWasted}</strong>
              </li>
              <li>
                <span>Cut-off messages</span>
                <strong className="mono">{stats.skippedManual ? '—' : stats.truncations}</strong>
              </li>
            </ul>
          </div>

          <div className="compare-col is-capture">
            <div className="compare-head mono">LEVEL 4 · ONE-CLICK CAPTURE</div>
            <ul className="compare-list">
              <li>
                <span>Saved snapshot ID</span>
                <strong className="mono">con_01</strong>
              </li>
              <li>
                <span>Transfer format</span>
                <strong className="mono">
                  {stats.transferMode === 'briefing'
                    ? '2-Pass Briefing'
                    : 'Full .md file'}
                </strong>
              </li>
              <li>
                <span>Handoff speed</span>
                <strong className="mono">{stats.captureSeconds || 1}s</strong>
              </li>
              <li>
                <span>Confused AI replies</span>
                <strong className="mono">0</strong>
              </li>
              <li>
                <span>Patience remaining</span>
                <strong className="mono">{Math.round(patience)} / 100</strong>
              </li>
            </ul>
          </div>
        </div>

        <p className="safe-about">
          <strong>Cross Context</strong> is a browser extension that carries a
          conversation from one AI chat to another.{' '}
          <a
            href="https://github.com/Shriraj888/Cross-Context"
            target="_blank"
            rel="noreferrer"
            className="safe-link"
          >
            View on GitHub ↗
          </a>
        </p>

        <div className="receipt-actions">
          <button type="button" className="btn-hero" onClick={onRestart}>
            ▶ Play Again
          </button>
          <button
            type="button"
            className="btn-hero-ghost"
            onClick={() => onJumpShift(2)}
          >
            Replay Level 3 (Flood)
          </button>
        </div>
      </section>
    </main>
  )
}
