import { Briefcase, Lock, Play, Zap } from 'lucide-react'
import { PLATFORMS } from '../data/shifts.js'
import { BotAvatarSvg } from './BotMascot.jsx'
import { CarryOverMark } from './DeskIcons.jsx'

export default function TitleOverlay({ onStart, onJumpShift }) {
  return (
    <main className="title-stage">
      {/* Live atmospheric desk diorama behind title */}
      <div className="title-diorama" aria-hidden="true">
        <div className="diorama-desk-left">
          <div className="diorama-slip is-mid" />
          <div className="diorama-slip is-old is-short" />
          <div className="diorama-slip" />
          <div className="diorama-shutter">RATE LIMIT HIT</div>
        </div>

        <div className="diorama-desk-right">
          <div className="diorama-bot-preview">
            <BotAvatarSvg platform={PLATFORMS.claude} mood="confused" size={88} />
          </div>
          <div className="diorama-slip is-short" style={{ alignSelf: 'center' }} />
        </div>
      </div>

      <section className="title-plate" aria-labelledby="hero-title">
        <div className="title-emblem">
          <CarryOverMark size={44} />
        </div>
        <h1 id="hero-title" className="hero-title">
          CarryOver
        </h1>
        <p className="hero-sub">
          Your AI chat hits its limit mid-project. Pack the facts that matter into the next desk’s carry case — or capture everything in one click.
        </p>

        <div className="title-beats" aria-label="How the game plays">
          <div className="beat-tile">
            <Lock size={20} strokeWidth={2.2} aria-hidden="true" />
            <span>Chat locks</span>
          </div>
          <div className="beat-tile">
            <Briefcase size={20} strokeWidth={2.2} aria-hidden="true" />
            <span>Pack the case</span>
          </div>
          <div className="beat-tile is-brass">
            <Zap size={20} strokeWidth={2.2} aria-hidden="true" />
            <span>1-click capture</span>
          </div>
        </div>

        <div className="hero-actions">
          <button type="button" className="btn-ink btn-hero-play" onClick={onStart}>
            <Play size={18} strokeWidth={2.5} fill="currentColor" aria-hidden="true" />
            Play
          </button>
          <button
            type="button"
            className="btn-brass btn-hero-demo"
            onClick={() => onJumpShift(3)}
          >
            <Zap size={17} strokeWidth={2.4} aria-hidden="true" />
            Try One-Click Capture
          </button>
        </div>

        <p className="hero-footnote">
          Click, drag, or press 1–9 · Free hints · No countdown timer
        </p>
      </section>
    </main>
  )
}
