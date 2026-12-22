import { useEffect, useReducer, useRef, useState } from 'react'
import { SHIFTS } from './data/shifts.js'
import { sound } from './game/audio.js'
import { createInitialState, createReducer } from './game/reducer.js'
import { stressTint, tokensUsed } from './game/rules.js'
import AppPreview from './components/AppPreview.jsx'
import EndReceipt from './components/EndReceipt.jsx'
import FxLayer from './components/FxLayer.jsx'
import LeftChatPane from './components/LeftChatPane.jsx'
import RightTargetPane from './components/RightTargetPane.jsx'
import TitleOverlay from './components/TitleOverlay.jsx'
import TopBar from './components/TopBar.jsx'

const gameReducer = createReducer()

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, SHIFTS, createInitialState)
  const [muted, setMuted] = useState(false)
  const [streamText, setStreamText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [arcKey, setArcKey] = useState(0)
  const [confettiKey, setConfettiKey] = useState(0)
  const [guillotineActive, setGuillotineActive] = useState(false)
  const lastEventRef = useRef(0)
  const shakeTimerRef = useRef(null)

  const triggerShake = () => {
    setShaking(false)
    window.clearTimeout(shakeTimerRef.current)
    window.requestAnimationFrame(() => {
      setShaking(true)
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 360)
    })
  }

  const shift = state.shifts[state.shiftIndex]
  const dusk = stressTint(state.patience)
  const packedCount = Object.keys(state.selected).length
  const used = tokensUsed(state.activeCards, state.selected)
  const overLimit = shift.mode === 'manual' && used > shift.budget

  // Gentle play-time & Level 3 flood ticker (no clock pressure or timeout!)
  useEffect(() => {
    if (state.screen !== 'play') return undefined
    const id = window.setInterval(() => {
      dispatch({ type: 'TICK', deltaSeconds: 0.5 })
    }, 500)
    return () => window.clearInterval(id)
  }, [state.screen])

  // Rate-limit shutter slam timer on level start
  useEffect(() => {
    if (state.screen !== 'slam') return undefined
    const id = window.setTimeout(() => {
      sound.slam()
      triggerShake()
      dispatch({ type: 'FINISH_SLAM' })
    }, shift.slamDelayMs || 1400)
    return () => window.clearTimeout(id)
  }, [state.screen, state.shiftIndex, shift.slamDelayMs])

  // Level 4 Capture vacuum scanline animation timer
  useEffect(() => {
    if (state.screen !== 'capturing') return undefined
    sound.scan()
    const id = window.setTimeout(() => {
      sound.drop(0.95)
      dispatch({ type: 'FINISH_CAPTURE' })
    }, 900)
    return () => window.clearTimeout(id)
  }, [state.screen])

  // Level 4 optional 2-Pass Structured Briefing timer
  useEffect(() => {
    if (state.transferMode !== 'briefing' || state.briefingPass !== 1) return undefined
    const id = window.setTimeout(() => {
      sound.drop(0.8)
      dispatch({ type: 'COMPLETE_BRIEFING_PASS' })
    }, 850)
    return () => window.clearTimeout(id)
  }, [state.transferMode, state.briefingPass])

  // Typewriter live AI response stream
  useEffect(() => {
    const fullText = state.aiStream?.text || ''
    if (!fullText) {
      setStreamText('')
      setIsStreaming(false)
      return undefined
    }
    setStreamText('')
    setIsStreaming(true)
    let i = 0
    const step = fullText.length > 140 ? 4 : 3
    const id = window.setInterval(() => {
      i = Math.min(fullText.length, i + step)
      setStreamText(fullText.slice(0, i))
      if (i % 12 === 0) sound.typeTick()
      if (i >= fullText.length) {
        setIsStreaming(false)
        window.clearInterval(id)
      }
    }, 18)
    return () => window.clearInterval(id)
  }, [state.aiStream])

  // Audio + FX reactions tied to discrete reducer events
  useEffect(() => {
    const ev = state.lastEvent
    if (!ev || ev.seq === lastEventRef.current) return
    lastEventRef.current = ev.seq

    if (ev.type === 'flood') {
      sound.flood()
    } else if (ev.type === 'guillotine') {
      sound.guillotine()
      triggerShake()
      setGuillotineActive(true)
      window.setTimeout(() => setGuillotineActive(false), 1200)
    } else if (ev.type === 'fail') {
      sound.glitch()
      triggerShake()
    } else if (ev.type === 'success') {
      sound.success()
      setArcKey((k) => k + 1)
      setConfettiKey((k) => k + 1)
    } else if (ev.type === 'victory_transfer') {
      sound.victory()
      setArcKey((k) => k + 1)
      setConfettiKey((k) => k + 1)
    }
  }, [state.lastEvent])

  // Lose jingle
  useEffect(() => {
    if (state.screen === 'lose') {
      sound.lose()
    }
  }, [state.screen])

  // Keyboard shortcuts (1-9 toggle cards, C capture, H hint, Enter send/advance, M mute)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      const key = e.key.toLowerCase()
      if (key === 'm') {
        setMuted((prev) => {
          sound.muted = !prev
          return !prev
        })
        return
      }
      if (state.screen === 'slam' && (key === 'enter' || key === ' ')) {
        e.preventDefault()
        dispatch({ type: 'FINISH_SLAM' })
        return
      }
      if (state.screen !== 'play') return

      if (key === 'h') {
        sound.click(1.15)
        dispatch({ type: 'REQUEST_HINT' })
        return
      }

      if (shift.mode === 'manual' && /^[1-9]$/.test(key)) {
        const idx = Number(key) - 1
        const card = state.activeCards[idx]
        if (card) {
          handleToggleCard(card.id)
        }
        return
      }

      if (key === 'c' && shift.mode === 'capture' && !state.snapshotSaved) {
        dispatch({ type: 'START_CAPTURE' })
        return
      }

      if (key === 'enter' && !e.shiftKey) {
        if (state.aiStream?.ok || state.loseReason) {
          dispatch({ type: 'ADVANCE_AFTER_STREAM' })
        } else if (shift.mode === 'manual' && packedCount > 0 && !isStreaming) {
          dispatch({ type: 'SEND_MANUAL' })
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const handleToggleMute = () => {
    setMuted((prev) => {
      sound.muted = !prev
      return !prev
    })
  }

  const handleToggleCard = (cardId) => {
    const wasSelected = Boolean(state.selected[cardId])
    if (wasSelected) {
      sound.remove()
    } else {
      sound.drop(used / Math.max(1, shift.budget))
    }
    dispatch({ type: 'TOGGLE_CARD', cardId })
  }

  const handleDropCard = (cardId) => {
    if (!state.selected[cardId]) {
      sound.drop(used / Math.max(1, shift.budget))
    }
    dispatch({ type: 'SET_CARD_PACKED', cardId, packed: true })
  }

  const handleToggleCompress = (cardId) => {
    sound.snip()
    dispatch({ type: 'TOGGLE_COMPRESS', cardId })
  }

  const handleStart = () => {
    sound.click(1.1)
    dispatch({ type: 'START' })
  }

  const handleJumpShift = (index) => {
    sound.click(1.05)
    dispatch({ type: 'JUMP_TO_SHIFT', index })
  }

  const handleRequestHint = () => {
    sound.click(1.2)
    dispatch({ type: 'REQUEST_HINT' })
  }

  // Dynamic plain-English "What to do right now" step guide
  const currentStep =
    shift.mode === 'capture'
      ? state.snapshotSaved
        ? 'Now pick a format on the right and click Attach & send.'
        : 'Click the big orange "Capture whole chat" button at the bottom left.'
      : state.aiStream?.ok
        ? 'Great! Click "Next Level →" at the bottom right.'
        : overLimit
          ? shift.allowTrim
            ? 'Too big to fit! Remove chatter/old plans, or click "Shorten" on long cards.'
            : 'Too big to fit! Remove chatter or old plans so nothing gets cut off.'
          : packedCount === 0
            ? 'Step 1: Click the green KEEP messages on the left to add them to the new chat.'
            : 'Step 2: When you have the facts you need, click Send at the bottom right.'

  if (state.screen === 'title') {
    return (
      <div className="desk-root" style={{ '--dusk': 0.08 }}>
        <TitleOverlay onStart={handleStart} onJumpShift={handleJumpShift} />
      </div>
    )
  }

  if (state.screen === 'win' || state.screen === 'lose') {
    return (
      <div className="desk-root" style={{ '--dusk': dusk }}>
        <EndReceipt
          didWin={state.screen === 'win'}
          patience={state.patience}
          stats={state.stats}
          onRestart={() => dispatch({ type: 'RESTART' })}
          onRetryShift={() => dispatch({ type: 'RETRY_SHIFT' })}
          onJumpShift={handleJumpShift}
        />
      </div>
    )
  }

  return (
    <div className="desk-root" style={{ '--dusk': dusk }}>
      <div className={`workbench${shaking ? ' do-shake' : ''}`}>
        <TopBar
          shifts={state.shifts}
          shiftIndex={state.shiftIndex}
          patience={state.patience}
          muted={muted}
          onToggleMute={handleToggleMute}
          onRequestHint={handleRequestHint}
          onJumpShift={handleJumpShift}
          onGoTitle={() => dispatch({ type: 'RESTART' })}
        />

        <div className="shift-banner">
          <div className="shift-banner-text">
            <span className="shift-tag mono">LEVEL {shift.id} OF {state.shifts.length}</span>
            <h1 className="level-heading">{shift.title}</h1>
            <span className="shift-sub">{shift.subtitle}</span>
          </div>
          <AppPreview
            shift={shift}
            previewState={state.previewState}
            buildPct={state.buildPct}
          />
        </div>

        {/* Live plain-English guidance strip (plus Hint callout when requested) */}
        <div
          className={`guide-bar${state.hint ? ' is-hint' : overLimit ? ' is-warn' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span className="guide-icon" aria-hidden="true">
            {state.hint ? '💡' : overLimit ? '⚠️' : '👉'}
          </span>
          <span className="guide-text">
            {state.hint ? state.hint.text : currentStep}
          </span>
          {!state.hint && state.screen === 'play' && !state.aiStream?.ok && (
            <button
              type="button"
              className="guide-hint-link"
              onClick={handleRequestHint}
            >
              Need a hint?
            </button>
          )}
        </div>

        <main className="split-stage">
          <LeftChatPane
            shift={shift}
            cards={state.activeCards}
            selected={state.selected}
            shreddedIds={state.shreddedIds}
            hintCardId={state.hint?.cardId || null}
            screen={state.screen}
            snapshotSaved={state.snapshotSaved}
            onToggleCard={handleToggleCard}
            onToggleCompress={handleToggleCompress}
            onStartCapture={() => dispatch({ type: 'START_CAPTURE' })}
            onSkipSlam={() => {
              sound.slam()
              dispatch({ type: 'FINISH_SLAM' })
            }}
            onDragStart={() => sound.click(0.95)}
          />

          <div className="stage-bridge" aria-hidden="true">
            <span className="bridge-arrow">{shift.mode === 'capture' ? '⚡' : '→'}</span>
          </div>

          <RightTargetPane
            shift={shift}
            cards={state.activeCards}
            selected={state.selected}
            shreddedIds={state.shreddedIds}
            aiStream={state.aiStream}
            streamText={streamText}
            isStreaming={isStreaming}
            snapshotSaved={state.snapshotSaved}
            transferMode={state.transferMode}
            briefingPass={state.briefingPass}
            guillotineActive={guillotineActive}
            isLastShift={state.shiftIndex === state.shifts.length - 1}
            loseReason={state.loseReason}
            onDropCard={handleDropCard}
            onRemoveCard={handleToggleCard}
            onClearPacked={() => {
              sound.remove()
              dispatch({ type: 'CLEAR_PACKED' })
            }}
            onSendManual={() => dispatch({ type: 'SEND_MANUAL' })}
            onSetTransferMode={(mode) => {
              sound.click(mode === 'briefing' ? 1.2 : 1)
              dispatch({ type: 'SET_TRANSFER_MODE', mode })
            }}
            onSendSnapshot={(mode) => dispatch({ type: 'SEND_SNAPSHOT', mode })}
            onRequestHint={handleRequestHint}
            onAdvance={() => {
              sound.click(1.15)
              dispatch({ type: 'ADVANCE_AFTER_STREAM' })
            }}
          />

          <FxLayer
            event={state.lastEvent}
            arcKey={arcKey}
            confettiKey={confettiKey}
          />
        </main>
      </div>
    </div>
  )
}
