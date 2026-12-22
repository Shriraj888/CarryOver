export default function TitleOverlay({ onStart, onJumpShift }) {
  return (
    <main className="title-stage">
      {/* Animated mock split-screen drama in the background */}
      <div className="title-backdrop" aria-hidden="true">
        <div className="mock-pane mock-left">
          <div className="mock-bar" />
          <div className="mock-line w-80" />
          <div className="mock-line w-60" />
          <div className="mock-line w-90" />
          <div className="mock-lock mono">⛔ RATE LIMIT HIT</div>
        </div>
        <div className="mock-bolt">⚡</div>
        <div className="mock-pane mock-right">
          <div className="mock-bar" />
          <div className="mock-bubble mono">“Hi! What are we building?”</div>
          <div className="mock-line w-50" />
        </div>
      </div>

      <section className="title-card" aria-labelledby="hero-title">
        <div className="title-pill mono">A SHORT, PLAYABLE DEMO</div>
        <h1 id="hero-title" className="hero-title">
          CarryOver
        </h1>
        <p className="hero-sub">
          Ever hit an AI chat limit and have to explain your whole project all
          over again? This game lets you feel why that’s painful — and how a
          one-click handoff fixes it.
        </p>

        {/* Instant 3-step visual summary */}
        <ol className="how-strip" aria-label="How to play in 3 steps">
          <li className="how-step">
            <span className="how-num mono" aria-hidden="true">1</span>
            <span>Old chat locks</span>
          </li>
          <li className="how-step">
            <span className="how-num mono" aria-hidden="true">2</span>
            <span>Pick the key facts</span>
          </li>
          <li className="how-step is-highlight">
            <span className="how-num mono" aria-hidden="true">3</span>
            <span>Or Capture in 1 click</span>
          </li>
        </ol>

        <div className="hero-actions">
          <button type="button" className="btn-hero" onClick={onStart}>
            ▶ Play Game
          </button>
          <button
            type="button"
            className="btn-hero-ghost"
            onClick={() => onJumpShift(3)}
          >
            ⚡ Try One-Click Demo (Level 4)
          </button>
        </div>

        <p className="hero-note">
          No timer · Click or drag cards · Free <strong>Hint</strong> button inside
        </p>
      </section>
    </main>
  )
}
