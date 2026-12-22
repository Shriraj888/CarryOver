import { AlertTriangle, CheckCircle2, ExternalLink, Play, RotateCcw, Zap } from 'lucide-react'

export default function EndReceipt({
  didWin,
  patience,
  stats,
  allCleared = false,
  hasManualRun = !stats?.skippedManual,
  onRestart,
  onRetryShift,
  onJumpShift,
}) {
  if (!didWin) {
    return (
      <main className="end-stage">
        <section className="receipt-sheet" aria-labelledby="end-heading">
          <div className="receipt-head">
            <span className="receipt-stamp is-lose">
              <AlertTriangle size={14} strokeWidth={2.5} aria-hidden="true" />
              Out of patience
            </span>
          </div>
          <h1 id="end-heading" className="receipt-title">
            Repeating yourself got exhausting.
          </h1>
          <p className="receipt-lead">
            Every confused bot reply drained stamina. Retry this level with the Hint button, skip creased old plans, or jump straight to Level 4 to try One-Click Capture.
          </p>
          <div className="receipt-actions">
            <button type="button" className="btn-ink" onClick={onRetryShift}>
              <RotateCcw size={16} strokeWidth={2.4} aria-hidden="true" />
              Retry Level
            </button>
            <button
              type="button"
              className="btn-brass"
              onClick={() => onJumpShift(3)}
            >
              <Zap size={16} strokeWidth={2.4} aria-hidden="true" />
              Try Level 4
            </button>
            <button type="button" className="btn-paper" onClick={onRestart}>
              Title
            </button>
          </div>
        </section>
      </main>
    )
  }

  const manualTimeText = !hasManualRun
    ? 'Skipped'
    : `${Math.max(1, Math.round(stats.manualSeconds))}s`
  const stampText = allCleared
    ? 'All 4 deliveries complete'
    : hasManualRun
      ? 'Handoff complete'
      : 'One-click capture demo'

  return (
    <main className="end-stage">
      <section className="receipt-sheet" aria-labelledby="end-heading">
        <div className="receipt-head">
          <span className="receipt-stamp">
            <CheckCircle2 size={14} strokeWidth={2.5} aria-hidden="true" />
            {stampText}
          </span>
          <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-faint)' }}>
            MANIFEST #01
          </span>
        </div>

        <h1 id="end-heading" className="receipt-title">
          {hasManualRun ? 'Feel the difference?' : 'One click. Zero re-explaining.'}
        </h1>

        <div className="compare-grid">
          <div className="compare-col">
            <div className="compare-head">
              {!hasManualRun
                ? 'Manual · Skipped'
                : allCleared
                  ? 'Levels 1–3 · By Hand'
                  : 'Manual Run'}
            </div>
            <ul className="compare-list">
              <li>
                <span>Sorting time</span>
                <strong className="mono">{manualTimeText}</strong>
              </li>
              <li>
                <span>Slips moved</span>
                <strong className="mono">{hasManualRun ? stats.cardsTouched : '—'}</strong>
              </li>
              <li>
                <span>Confused replies</span>
                <strong className="mono">{hasManualRun ? stats.failedSends : '—'}</strong>
              </li>
              <li>
                <span>Junk packed</span>
                <strong className="mono">{hasManualRun ? stats.fluffTokensWasted : '—'}</strong>
              </li>
              <li>
                <span>Shredded overflows</span>
                <strong className="mono">{hasManualRun ? stats.truncations : '—'}</strong>
              </li>
            </ul>
          </div>

          <div className="compare-col is-capture">
            <div className="compare-head">
              <Zap size={13} strokeWidth={2.5} aria-hidden="true" />
              Level 4 · Capture
            </div>
            <ul className="compare-list">
              <li>
                <span>Snapshot ID</span>
                <strong className="mono">con_01</strong>
              </li>
              <li>
                <span>Format</span>
                <strong className="mono">
                  {stats.transferMode === 'briefing' ? '2-Pass Briefing' : 'Full .md'}
                </strong>
              </li>
              <li>
                <span>Handoff speed</span>
                <strong className="mono">{stats.captureSeconds || 1}s</strong>
              </li>
              <li>
                <span>Confused replies</span>
                <strong className="mono">0</strong>
              </li>
              <li>
                <span>Patience left</span>
                <strong className="mono">{Math.round(patience)} / 100</strong>
              </li>
            </ul>
          </div>
        </div>

        <p className="receipt-about">
          <strong>Cross Context</strong> is a browser extension that carries a conversation from one AI chat to another.{' '}
          <a
            href="https://github.com/Shriraj888/Cross-Context"
            target="_blank"
            rel="noreferrer"
            className="receipt-link"
          >
            GitHub
            <ExternalLink size={13} strokeWidth={2.3} aria-hidden="true" />
          </a>
        </p>

        <div className="receipt-actions">
          <button type="button" className="btn-ink" onClick={onRestart}>
            <Play size={16} strokeWidth={2.5} fill="currentColor" aria-hidden="true" />
            Play Again
          </button>
          <button
            type="button"
            className="btn-brass"
            onClick={() => onJumpShift(2)}
          >
            Replay Flood Level
          </button>
        </div>
      </section>
    </main>
  )
}
