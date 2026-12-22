export default function SavedDrawer({
  shift,
  transferMode,
  briefingPass,
  onSetTransferMode,
  onSendSnapshot,
  disabled,
}) {
  return (
    <div
      className="saved-drawer"
      draggable={!disabled}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/snapshot', shift.snapshotId)
        e.dataTransfer.effectAllowed = 'copy'
      }}
    >
      <div className="saved-head">
        <span className="saved-id mono">
          <span className="saved-dot" aria-hidden="true" />
          Saved: <strong>{shift.snapshotId}</strong>
        </span>
        <span className="saved-pill mono">1-click local snapshot</span>
      </div>

      <div className="mode-toggle" role="tablist" aria-label="Transfer format">
        <button
          type="button"
          role="tab"
          aria-selected={transferMode === 'markdown'}
          className={`mode-btn${transferMode === 'markdown' ? ' is-active' : ''}`}
          onClick={() => onSetTransferMode('markdown')}
        >
          📄 Full Markdown
          <small className="mono">{shift.snapshotId}.md</small>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={transferMode === 'briefing'}
          className={`mode-btn${transferMode === 'briefing' ? ' is-active' : ''}`}
          onClick={() => onSetTransferMode('briefing')}
        >
          ✨ 2-Pass Briefing
          <small className="mono">Optional · no transcript</small>
        </button>
      </div>

      {transferMode === 'markdown' ? (
        <div className="snapshot-preview mono">
          <div className="snap-line">
            # {shift.snapshotId}.md — {shift.cards.length} messages preserved
          </div>
          <div className="snap-sub">
            Includes full transcript, decisions, errors &amp; failed attempts.
          </div>
        </div>
      ) : (
        <div className="briefing-grid">
          {briefingPass < 2 ? (
            <div className="briefing-loading mono">
              <span className="mini-spinner" aria-hidden="true" />
              Running 2-pass extraction (sent to Gemini API in real life)...
            </div>
          ) : (
            <>
              {shift.briefingBuckets.map((b) => (
                <div key={b.key} className="briefing-cell">
                  <span className="briefing-key mono">{b.key}</span>
                  <span className="briefing-val">{b.value}</span>
                </div>
              ))}
              <p className="briefing-note mono">
                Note: briefing summarizes key facts without the full transcript.
              </p>
            </>
          )}
        </div>
      )}

      <button
        type="button"
        className="btn-transfer-now"
        disabled={disabled || (transferMode === 'briefing' && briefingPass < 2)}
        onClick={() => onSendSnapshot(transferMode)}
      >
        {transferMode === 'briefing'
          ? `Send briefing → ${shift.targetPlatform === 'gemini' ? 'Gemini' : 'target AI'}`
          : `Attach ${shift.snapshotId}.md & send →`}
      </button>
    </div>
  )
}
