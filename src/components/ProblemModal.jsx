import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CopyX,
  Gauge,
  MessageSquareOff,
  Play,
  Scissors,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect } from 'react'
import { AI_PERSONAS } from '../game/puzzleConstants.js'
import AiLogo from './AiLogo.jsx'

const DETAILED_PROBLEMS = [
  {
    id: 'ctx',
    icon: Gauge,
    badge: 'CTX FULL',
    tone: 'is-danger',
    title: 'Context Window Exhaustion',
    body: 'Deep debugging sessions pile up stack traces, schemas, and failed attempts until the window hits 100%. Once full, the model forgets earlier constraints and repeats old mistakes.',
    meter: { label: 'Example: 200K / 200K tokens used', pct: 100 },
  },
  {
    id: 'limit',
    icon: AlertTriangle,
    badge: 'HTTP 429',
    tone: 'is-danger',
    title: 'Rate & Message Limits',
    body: 'You are one fix away from shipping when a cooldown hits. Your conversation stays trapped behind a lockout banner until the quota resets hours later.',
  },
  {
    id: 'reset',
    icon: MessageSquareOff,
    badge: '0% MEMORY',
    tone: 'is-warn',
    title: 'Starting Over in Every AI',
    body: 'Opening another model means zero shared history. You lose momentum re-explaining your goal, tech stack, active error, and everything you already tried.',
  },
  {
    id: 'copy',
    icon: CopyX,
    badge: 'BROKEN PASTE',
    tone: 'is-warn',
    title: 'Messy Manual Copy-Pasting',
    body: 'Selecting giant chat transcripts breaks code fences, drops context order, and buries key decisions inside walls of filler text.',
  },
]

const SOLUTION_STEPS = [
  {
    num: '1',
    title: 'Capture (Scrape)',
    desc: 'Will read messages directly from an open AI chat tab — eliminating copy-pasting or re-typing.',
    chip: 'Local-first',
  },
  {
    num: '2',
    title: 'Save Snapshot (con_01.md)',
    desc: 'Will store the conversation in the browser with a clean ID (con_01) as a portable Markdown file.',
    chip: 'Boundary-safe',
  },
  {
    num: '3',
    title: 'Transfer & Inject',
    desc: 'Will open your chosen target AI and attach con_01.md automatically, with fallback text insertion, copy, or drag-and-drop.',
    chip: 'Zero re-explain',
  },
]

const SUPPORTED_PLATFORMS = [
  { id: 'claude', limit: '200K window · Message caps', role: 'Planned Source & Target' },
  { id: 'chatgpt', limit: '128K window · Model quotas', role: 'Planned Source & Target' },
  { id: 'gemini', limit: 'Token cap · Long threads', role: 'Planned Source & Target' },
  { id: 'grok', limit: '429 rate-limit cooldowns', role: 'Planned Source & Target' },
  { id: 'perplexity', limit: 'Max turns per thread', role: 'Planned Source & Target' },
]

export default function ProblemModal({ onClose, onPlay }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div
      className="ct-modal-bg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="problem-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="ct-card ct-problem-modal">
        {/* Header */}
        <div className="ct-pm-head">
          <div className="ct-pm-head-left">
            <span className="ct-tag is-danger-tag">
              <AlertTriangle size={13} strokeWidth={2.7} aria-hidden="true" />
              PROBLEM &amp; PROPOSED APPROACH
            </span>
            <h2 id="problem-modal-title" className="ct-card-h">
              Why AI chats break — and how we plan to solve it
            </h2>
          </div>
          <button
            type="button"
            className="ct-icon-btn ct-pm-close"
            onClick={onClose}
            aria-label="Close problem modal"
          >
            <X size={18} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>

        {/* Section 1: The Actual Problem */}
        <section className="ct-pm-section">
          <div className="ct-pm-sec-head is-problem">
            <AlertTriangle size={14} strokeWidth={2.7} aria-hidden="true" />
            <span>1 · THE ACTUAL PROBLEM</span>
          </div>
          <div className="ct-pm-prob-grid">
            {DETAILED_PROBLEMS.map((item) => {
              const Icon = item.icon
              return (
                <article key={item.id} className={`ct-prob-card ${item.tone}`}>
                  <div className="ct-prob-top">
                    <span className="ct-prob-heading">
                      <span className="ct-prob-icon" aria-hidden="true">
                        <Icon size={15} strokeWidth={2.6} />
                      </span>
                      <strong>{item.title}</strong>
                    </span>
                    <span className="ct-prob-badge mono">{item.badge}</span>
                  </div>
                  <p>{item.body}</p>
                  {item.meter && (
                    <div className="ct-prob-meter-wrap">
                      <div className="ct-prob-meter-meta mono">
                        <span>{item.meter.label}</span>
                        <strong>{item.meter.pct}%</strong>
                      </div>
                      <div className="ct-prob-meter" aria-label="Context window 100 percent full">
                        <span className="ct-prob-meter-fill" style={{ width: `${item.meter.pct}%` }} />
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </section>

        {/* Section 2: How We Plan to Solve It */}
        <section className="ct-pm-section">
          <div className="ct-pm-sec-head is-solution">
            <Sparkles size={14} strokeWidth={2.7} aria-hidden="true" />
            <span>2 · OUR PROPOSED APPROACH</span>
          </div>

          <div className="ct-pm-steps">
            {SOLUTION_STEPS.map((step, i) => (
              <div key={step.num} className="ct-pm-step">
                <div className="ct-pm-step-top">
                  <span className="ct-fix-num mono">{step.num}</span>
                  <span className="ct-pm-step-chip mono">{step.chip}</span>
                </div>
                <strong>{step.title}</strong>
                <p>{step.desc}</p>
                {i < SOLUTION_STEPS.length - 1 && (
                  <span className="ct-pm-step-arrow" aria-hidden="true">
                    <ArrowRight size={14} strokeWidth={2.8} />
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Two Approaches shown in CarryOver */}
          <div className="ct-pm-approaches">
            <div className="ct-pm-app-card is-trad">
              <span className="ct-pm-app-head">
                <Scissors size={14} strokeWidth={2.6} aria-hidden="true" />
                <strong>Traditional Approach</strong>
              </span>
              <p>Cut the rope manually in-game to feel the friction of carrying context yourself without losing key facts.</p>
            </div>
            <div className="ct-pm-app-card is-scrap">
              <span className="ct-pm-app-head">
                <Bot size={15} strokeWidth={2.5} aria-hidden="true" />
                <strong>Scrapper Approach</strong>
              </span>
              <p>Watch the automated Scrapper scan the stuck chat, gather every context chip, and inject <code>con_01.md</code> straight into the target AI.</p>
            </div>
          </div>

          <div className="ct-pm-privacy">
            <ShieldCheck size={16} strokeWidth={2.5} aria-hidden="true" />
            <span>
              <strong>Concept &amp; privacy plan:</strong> We have <strong>not built the extension or solution yet</strong> — this game demonstrates our proposed approach. Standard transfer is designed to stay local in the browser until sent, and an optional AI summary mode would distill key facts (stack, errors, decisions, next steps) using a user-supplied key.
            </span>
          </div>
        </section>

        {/* Section 3: Target Platforms */}
        <section className="ct-pm-section">
          <div className="ct-pm-sec-head is-platforms">
            <ArrowRight size={14} strokeWidth={2.8} aria-hidden="true" />
            <span>3 · PLANNED SUPPORTED PLATFORMS (5/5)</span>
          </div>
          <div className="ct-pm-platforms">
            {SUPPORTED_PLATFORMS.map((pl) => {
              const p = AI_PERSONAS[pl.id]
              return (
                <div
                  key={pl.id}
                  className="ct-pm-plat-card"
                  style={{ '--ai-body': p.body, '--ai-belly': p.belly, '--ai-trim': p.trim }}
                >
                  <div className="ct-pm-plat-top">
                    <span className="ct-pm-plat-logo">
                      <AiLogo id={pl.id} size={22} color={p.body} />
                    </span>
                    <div className="ct-pm-plat-meta">
                      <strong>{p.name}</strong>
                      <small className="mono">{p.domain}</small>
                    </div>
                  </div>
                  <span className="ct-pm-plat-limit mono">! {pl.limit}</span>
                  <span className="ct-pm-plat-role">{pl.role}</span>
                </div>
              )
            })}
          </div>
        </section>

        {/* Footer */}
        <div className="ct-pm-footer">
          <p className="ct-credit" style={{ borderTop: 'none', paddingTop: 0, textAlign: 'left' }}>
            <strong>CarryOver</strong> is a concept preview — we haven&apos;t built the browser extension yet; this shows the approach we plan to use to carry context across AI chats.
          </p>
          <div className="ct-btn-row">
            <button type="button" className="ct-btn ct-btn-paper" onClick={onClose}>
              CLOSE
            </button>
            <button type="button" className="ct-btn ct-btn-play" onClick={onPlay}>
              <Play size={16} strokeWidth={2.6} fill="currentColor" aria-hidden="true" />
              PLAY NOW
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
