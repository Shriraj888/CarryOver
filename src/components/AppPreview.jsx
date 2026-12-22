export default function AppPreview({ shift, previewState, buildPct }) {
  const isHealthy = previewState === 'healthy'
  const isWrongStack = previewState === 'wrong_stack'
  const isRestartLoop = previewState === 'restarted_loop'
  const isReverted = previewState === 'reverted_firebase'
  const isNoGoal = previewState === 'no_goal'
  const isTruncated = previewState === 'truncated'
  const isCrashed = previewState === 'crashed'

  const statusBadge = isHealthy
    ? shift.previewFixedLabel
    : isWrongStack
      ? 'REWRITING IN PHP?!'
      : isRestartLoop
        ? 'RETRYING SAME FIX...'
        : isReverted
          ? 'ROLLED BACK TO OLD PLAN'
          : isNoGoal
            ? 'UNKNOWN APP ??'
            : isTruncated
              ? '✂ CONTEXT CUT OFF'
              : isCrashed
                ? shift.previewCrashLabel
                : 'Building live...'

  return (
    <section
      className={`app-preview state-${previewState}`}
      aria-label="Live ShipList app preview"
    >
      <div className="preview-chrome">
        <div className="preview-dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="preview-url mono">
          {isWrongStack ? 'localhost/shiplist/index.php' : 'localhost:5173/shiplist'}
        </span>
        <span className={`preview-status mono state-${previewState}`}>
          {statusBadge}
        </span>
      </div>

      <div className="preview-body">
        {isWrongStack ? (
          <div className="preview-gag preview-php">
            <strong>~* Welcome to ShipList.php (2004) *~</strong>
            <span className="mono">mysql_connect() deprecated · React deleted!</span>
          </div>
        ) : isReverted ? (
          <div className="preview-gag preview-revert">
            <span className="mono">⏪ Re-installing abandoned stack... Postgres config removed!</span>
          </div>
        ) : isRestartLoop ? (
          <div className="preview-gag preview-loop">
            <span className="mini-spinner" aria-hidden="true" />
            <span className="mono">“Have you tried restarting?” — attempt #4 still failing</span>
          </div>
        ) : isNoGoal ? (
          <div className="preview-gag preview-blank">
            <span className="mono">📄 Untitled Blog Template (Wait, what are we building?)</span>
          </div>
        ) : isTruncated ? (
          <div className="preview-gag preview-cut">
            <span className="mono">✂ Bottom messages shredded on overflow — error trace missing!</span>
          </div>
        ) : isCrashed ? (
          <div className="preview-gag preview-crash">
            <span className="crash-dot" aria-hidden="true">!</span>
            <span className="mono">BUILD PAUSED · {shift.previewCrashLabel}</span>
          </div>
        ) : (
          <div className="preview-mini-ui">
            <span className="mini-chip is-done">✓ Auth UI</span>
            <span className={`mini-chip${buildPct >= 40 ? ' is-done' : ''}`}>
              {buildPct >= 40 ? '✓' : '·'} Postgres
            </span>
            <span className={`mini-chip${buildPct >= 68 ? ' is-done' : ''}`}>
              {buildPct >= 68 ? '✓' : '·'} Refresh
            </span>
            <span className={`mini-chip${buildPct >= 86 ? ' is-done' : ''}`}>
              {buildPct >= 86 ? '✓' : '·'} Build
            </span>
            <span className={`mini-chip${buildPct >= 100 ? ' is-live' : ''}`}>
              {buildPct >= 100 ? '🚀 LIVE' : '· Deploy'}
            </span>
          </div>
        )}

        <div className="preview-progress">
          <div className="preview-progress-track">
            <div
              className="preview-progress-fill"
              style={{ width: `${buildPct}%` }}
            />
          </div>
          <span className="preview-pct mono">{buildPct}%</span>
        </div>
      </div>
    </section>
  )
}
