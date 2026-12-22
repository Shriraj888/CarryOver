import {
  AlertTriangle,
  ArrowRight,
  CopyX,
  Gauge,
  Grid3X3,
  MessageSquareOff,
  Play,
  RefreshCcw,
  Scissors,
  Sparkles,
  Star,
} from 'lucide-react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const PROBLEMS = [
  {
    id: 'ctx',
    icon: Gauge,
    badge: 'CTX FULL',
    title: 'Context Window Full',
    desc: 'Long chats hit 100% — new replies forget earlier code & goals.',
    meter: { label: '200K / 200K tokens', pct: 100 },
    tone: 'is-danger',
  },
  {
    id: 'limit',
    icon: AlertTriangle,
    badge: '429 LIMIT',
    title: 'Rate Limit Reached',
    desc: 'Locked out mid-debug until your cooldown resets hours later.',
    tone: 'is-danger',
  },
  {
    id: 'reset',
    icon: MessageSquareOff,
    badge: '0% MEMORY',
    title: 'Starting From Zero',
    desc: 'New chats know nothing about your stack, bugs, or tried fixes.',
    tone: 'is-warn',
  },
  {
    id: 'copy',
    icon: CopyX,
    badge: 'BROKEN PASTE',
    title: 'Copy-Paste Mess',
    desc: 'Huge transcripts split code blocks & bury key decisions.',
    tone: 'is-warn',
  },
]

const PLATFORM_WARNINGS = [
  { id: 'claude', msg: '200K full' },
  { id: 'chatgpt', msg: 'Limit hit' },
  { id: 'gemini', msg: 'Token cap' },
  { id: 'grok', msg: '429 rate' },
  { id: 'perplexity', msg: 'Max turns' },
]

const FLOATING_LOGOS = [
  { id: 'claude', size: 62, className: 'is-claude' },
  { id: 'chatgpt', size: 66, className: 'is-chatgpt' },
  { id: 'gemini', size: 60, className: 'is-gemini' },
  { id: 'grok', size: 58, className: 'is-grok' },
  { id: 'perplexity', size: 56, className: 'is-perplexity' },
]

const FIX_STEPS = [
  { n: '1', label: 'Scrape', text: 'your stuck chat locally' },
  { n: '2', label: 'Pack', text: 'goals, stack & bugs in con_01.md' },
  { n: '3', label: 'Inject', text: 'into the next AI with 0 re-typing' },
]

export default function TitleOverlay({ totalStars = 0, maxStars = 24, onPlay, onOpenLevels, onOpenProblem }) {
  return (
    <div className="ct-title-layer">
      {/* ── Ambient Floating Platform Logos (independent, no cards!) ──────── */}
      <div className="ct-hero-float-layer" aria-label="Planned supported AI platforms: Claude, ChatGPT, Gemini, Grok, Perplexity">
        {FLOATING_LOGOS.map((item) => {
          const p = AI_PERSONAS[item.id]
          return (
            <span
              key={item.id}
              className={`ct-float-logo ${item.className}`}
              title={`${p.name} (${p.domain})`}
              aria-hidden="true"
            >
              <AiLogo id={item.id} size={item.size} color={p.body} />
            </span>
          )
        })}
      </div>

      {/* ── Top Title Header ──────────────────────────────────────────────── */}
      <div className="ct-title-top">
        <div className="ct-badge">
          <Scissors size={13} strokeWidth={2.8} aria-hidden="true" />
          CARRYOVER · SOLVING AI CONTEXT LOSS
        </div>
        <h1 className="ct-logo">CarryOver</h1>
        <p className="ct-sub">
          Hit a <strong>context limit</strong> mid-project? Carry your chat to another AI without starting over.
        </p>

        {/* Compact problem strip shown on narrow screens where side cards hide */}
        <button
          type="button"
          className="ct-prob-strip"
          onClick={onOpenProblem}
          aria-label="Open Problem modal to see common AI context problems"
        >
          <span className="ct-prob-chip is-danger">
            <Gauge size={12} strokeWidth={2.6} aria-hidden="true" />
            Context Full
          </span>
          <span className="ct-prob-chip is-danger">
            <AlertTriangle size={12} strokeWidth={2.6} aria-hidden="true" />
            Limit Reached
          </span>
          <span className="ct-prob-chip is-warn">
            <MessageSquareOff size={12} strokeWidth={2.6} aria-hidden="true" />
            Lost Memory
          </span>
          <span className="ct-prob-chip is-warn">
            <CopyX size={12} strokeWidth={2.6} aria-hidden="true" />
            Copy-Paste Mess
          </span>
        </button>
      </div>

      {/* ── Left Desk Panel: Real-World Problems We Face ──────────────────── */}
      <aside className="ct-home-side is-left" aria-label="The problem we are solving">
        <div className="ct-side-banner is-problem">
          <AlertTriangle size={15} strokeWidth={2.7} aria-hidden="true" />
          <span>THE PROBLEM WE SOLVE</span>
        </div>

        <div className="ct-side-body">
          <div className="ct-prob-list">
            {PROBLEMS.map((p) => {
              const Icon = p.icon
              return (
                <article key={p.id} className={`ct-prob-card ${p.tone}`}>
                  <div className="ct-prob-top">
                    <span className="ct-prob-heading">
                      <span className="ct-prob-icon" aria-hidden="true">
                        <Icon size={15} strokeWidth={2.6} />
                      </span>
                      <strong>{p.title}</strong>
                    </span>
                    <span className="ct-prob-badge mono">{p.badge}</span>
                  </div>
                  <p>{p.desc}</p>
                  {p.meter && (
                    <div className="ct-prob-meter-wrap">
                      <div className="ct-prob-meter-meta mono">
                        <span>{p.meter.label}</span>
                        <strong>{p.meter.pct}%</strong>
                      </div>
                      <div className="ct-prob-meter" aria-label="Context window 100 percent full">
                        <span className="ct-prob-meter-fill" style={{ width: `${p.meter.pct}%` }} />
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      </aside>

      {/* ── Right Desk Panel: Platform Caps & Our Proposed Approach ───────── */}
      <aside className="ct-home-side is-right" aria-label="Our proposed approach to solve it">
        <div className="ct-side-banner is-solution">
          <Sparkles size={15} strokeWidth={2.7} aria-hidden="true" />
          <span>OUR PROPOSED APPROACH</span>
        </div>

        <div className="ct-side-body">
          <section className="ct-sol-block">
            <span className="ct-sol-kicker mono">WHEN ANY AI STOPS YOU</span>
            <div className="ct-plat-warns">
              {PLATFORM_WARNINGS.map((w) => {
                const p = AI_PERSONAS[w.id]
                return (
                  <div key={w.id} className="ct-plat-warn-row">
                    <span className="ct-plat-warn-left">
                      <span className="ct-plat-logo-dot">
                        <AiLogo id={w.id} size={15} color={p.body} />
                      </span>
                      <strong>{p.name}</strong>
                    </span>
                    <span className="ct-plat-warn-tag mono">! {w.msg}</span>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="ct-sol-block is-fix">
            <span className="ct-sol-kicker mono">HOW WE&apos;LL SOLVE IT (CONCEPT)</span>
            <div className="ct-fix-steps">
              {FIX_STEPS.map((s) => (
                <div key={s.n} className="ct-fix-step">
                  <span className="ct-fix-num mono">{s.n}</span>
                  <span>
                    <strong>{s.label}</strong> {s.text}
                  </span>
                </div>
              ))}
            </div>
            <div className="ct-sol-bridge mono">
              <span>Stuck chat</span>
              <ArrowRight size={13} strokeWidth={2.8} aria-hidden="true" />
              <span className="is-ok">Continue live</span>
            </div>
          </section>

          <div className="ct-sol-note">
            <RefreshCcw size={15} strokeWidth={2.5} aria-hidden="true" />
            <span>
              Try both <strong>Traditional</strong> (cut manually) &amp; <strong>Scrapper</strong> (auto-inject) inside every level.
            </span>
          </div>
        </div>
      </aside>

      {/* ── Bottom Actions ────────────────────────────────────────────────── */}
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
          <button type="button" className="ct-btn ct-btn-paper" onClick={onOpenProblem}>
            <AlertTriangle size={17} strokeWidth={2.6} aria-hidden="true" />
            PROBLEM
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
