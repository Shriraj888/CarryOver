import { AlertTriangle, Check, Database, KeyRound, Lock, Rocket, Scissors } from 'lucide-react'

export default function AppPreview({ shift, previewState, buildPct }) {
  const isHealthy = previewState === 'healthy'
  const isWrongStack = previewState === 'wrong_stack'
  const isRestartLoop = previewState === 'restarted_loop'
  const isReverted = previewState === 'reverted_firebase'
  const isNoGoal = previewState === 'no_goal'
  const isTruncated = previewState === 'truncated'
  const isCrashed = previewState === 'crashed'

  const statusText = isHealthy
    ? shift.previewFixedLabel
    : isWrongStack
      ? 'PHP?!'
      : isRestartLoop
        ? 'Looping'
        : isReverted
          ? 'Reverted'
          : isNoGoal
            ? 'Blank'
            : isTruncated
              ? 'Cut off'
              : isCrashed
                ? shift.previewCrashLabel
                : 'Building'

  const showGag = isWrongStack || isReverted || isRestartLoop || isNoGoal || isTruncated || isCrashed

  return (
    <section
      className={`monitor-frame state-${previewState}`}
      aria-label="ShipList app build monitor"
    >
      <div className="monitor-rail">
        <span className="mono">{isWrongStack ? 'index.php' : 'ShipList'}</span>
        <span>{statusText}</span>
      </div>

      <div className="monitor-screen">
        {showGag ? (
          <div className="monitor-gag">
            {isTruncated ? (
              <Scissors size={14} strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <AlertTriangle size={14} strokeWidth={2.4} aria-hidden="true" />
            )}
            <span>
              {isWrongStack && 'Rewriting app in PHP + MySQL!'}
              {isReverted && 'Rolled back to abandoned plan!'}
              {isRestartLoop && 'Repeating same failed fix...'}
              {isNoGoal && 'Blank template — no goal given'}
              {isTruncated && 'Bottom slips shredded!'}
              {isCrashed && `Paused · ${shift.previewCrashLabel}`}
            </span>
          </div>
        ) : (
          <div className="monitor-stages">
            <div className="stage-tile is-done">
              <Lock size={11} strokeWidth={2.5} aria-hidden="true" />
              <span>Auth</span>
            </div>
            <div className={`stage-tile${buildPct >= 40 ? ' is-done' : ''}`}>
              <Database size={11} strokeWidth={2.5} aria-hidden="true" />
              <span>DB</span>
            </div>
            <div className={`stage-tile${buildPct >= 68 ? ' is-done' : ''}`}>
              <KeyRound size={11} strokeWidth={2.5} aria-hidden="true" />
              <span>Token</span>
            </div>
            <div className={`stage-tile${buildPct >= 100 ? ' is-live' : buildPct >= 86 ? ' is-done' : ''}`}>
              {buildPct >= 100 ? (
                <Rocket size={11} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Check size={11} strokeWidth={2.5} aria-hidden="true" />
              )}
              <span>{buildPct >= 100 ? 'Live' : 'Ship'}</span>
            </div>
          </div>
        )}

        <div className="monitor-bar-row">
          <div className="monitor-bar">
            <div className="monitor-bar-fill" style={{ width: `${buildPct}%` }} />
          </div>
          <span className="monitor-pct mono">{buildPct}%</span>
        </div>
      </div>
    </section>
  )
}
