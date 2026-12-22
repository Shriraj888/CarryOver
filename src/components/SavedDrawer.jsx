import { FileText, FolderCheck, Sparkles } from 'lucide-react'

export default function SavedDrawer({
  shift,
  transferMode,
  briefingPass,
  onSetTransferMode,
  disabled,
  folioRef,
}) {
  return (
    <div
      ref={folioRef}
      className="folio-dock"
      draggable={!disabled}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/snapshot', shift.snapshotId)
        e.dataTransfer.effectAllowed = 'copy'
      }}
    >
      <div className="folio-head">
        <span className="folio-id">
          <FolderCheck size={18} strokeWidth={2.4} aria-hidden="true" />
          Folio {shift.snapshotId}
        </span>
        <span className="folio-drag-hint">Local browser snapshot</span>
      </div>

      <div className="format-switch" role="tablist" aria-label="Transfer format">
        <button
          type="button"
          role="tab"
          aria-selected={transferMode === 'markdown'}
          className={`format-opt${transferMode === 'markdown' ? ' is-active' : ''}`}
          onClick={() => onSetTransferMode('markdown')}
        >
          <span className="format-opt-top">
            <FileText size={14} strokeWidth={2.3} aria-hidden="true" />
            Full Markdown
          </span>
          <small className="mono">{shift.snapshotId}.md</small>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={transferMode === 'briefing'}
          className={`format-opt${transferMode === 'briefing' ? ' is-active' : ''}`}
          onClick={() => onSetTransferMode('briefing')}
        >
          <span className="format-opt-top">
            <Sparkles size={14} strokeWidth={2.3} aria-hidden="true" />
            2-Pass Briefing
          </span>
          <small>Summary only</small>
        </button>
      </div>

      {transferMode === 'markdown' ? (
        <div className="folio-preview-md">
          <strong># {shift.snapshotId}.md — {shift.cards.length} messages</strong>
          <span>
            Full verbatim transcript preserved: goal, stack, errors, decisions, and failed attempts.
          </span>
        </div>
      ) : (
        <div className="briefing-grid">
          {briefingPass < 2 ? (
            <div className="briefing-loading">
              <span className="mini-spinner" aria-hidden="true" />
              Extracting 2-pass briefing (uses your Gemini API key in Cross Context)...
            </div>
          ) : (
            <>
              {shift.briefingBuckets.map((b, i) => (
                <div
                  key={b.key}
                  className="briefing-cell"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  <span className="briefing-key">{b.key}</span>
                  <span className="briefing-val">{b.value}</span>
                </div>
              ))}
              <p className="briefing-note">
                Note: 2-pass briefing summarizes facts without the full transcript.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  )
}
