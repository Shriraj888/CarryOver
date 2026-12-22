import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { ArrowRight, Zap } from 'lucide-react'
import { SHIFTS } from './data/shifts.js'
import { sound } from './game/audio.js'
import { createInitialState, createReducer } from './game/reducer.js'
import { stressTint, tokensUsed } from './game/rules.js'
import EndReceipt from './components/EndReceipt.jsx'
import FlightLayer from './components/FlightLayer.jsx'
import FxLayer from './components/FxLayer.jsx'
import LeftChatPane from './components/LeftChatPane.jsx'
import MobileActionBar from './components/MobileActionBar.jsx'
import RightTargetPane from './components/RightTargetPane.jsx'
import TitleOverlay from './components/TitleOverlay.jsx'
import TopBar from './components/TopBar.jsx'

const gameReducer = createReducer()

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, SHIFTS, createInitialState)
  const [muted, setMuted] = useState(sound.muted)
  const [streamText, setStreamText] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const [shaking, setShaking] = useState(false)
  const [arcKey, setArcKey] = useState(0)
  const [confettiKey, setConfettiKey] = useState(0)
  const [isBouncing, setIsBouncing] = useState(false)
  const [guillotineActive, setGuillotineActive] = useState(false)
  const [chutePuffing, setChutePuffing] = useState(false)

  const lastEventRef = useRef(0)
  const shakeTimerRef = useRef(null)
  const bounceTimerRef = useRef(null)
  const flightRef = useRef(null)
  const caseRef = useRef(null)
  const folioRef = useRef(null)
  const slipRefs = useRef({})

  const triggerBounce = () => {
    setIsBouncing(false)
    window.clearTimeout(bounceTimerRef.current)
    window.requestAnimationFrame(() => {
      setIsBouncing(true)
      bounceTimerRef.current = window.setTimeout(() => setIsBouncing(false), 280)
    })
  }

  const registerSlipRef = useCallback((id, el) => {
    if (el) {
      slipRefs.current[id] = el
    } else {
      delete slipRefs.current[id]
    }
  }, [])

  const triggerShake = () => {
    setShaking(false)
    window.clearTimeout(shakeTimerRef.current)
    window.requestAnimationFrame(() => {
      setShaking(true)
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 380)
    })
  }

  const shift = state.shifts[state.shiftIndex]
  const dusk = stressTint(state.patience)
  const packedCount = Object.keys(state.selected).length
  const used = tokensUsed(state.activeCards, state.selected)
  const locked = Boolean(state.aiStream?.ok || state.loseReason)

  // Gentle elapsed ticker & Level 3 flood chute
  useEffect(() => {
    if (state.screen !== 'play') return undefined
    const id = window.setInterval(() => {
      dispatch({ type: 'TICK', deltaSeconds: 0.5 })
    }, 500)
    return () => window.clearInterval(id)
  }, [state.screen])

  // Rate-limit shutter slam auto-open
  useEffect(() => {
    if (state.screen !== 'slam') return undefined
    const id = window.setTimeout(() => {
      sound.slam()
      triggerShake()
      dispatch({ type: 'FINISH_SLAM' })
    }, shift.slamDelayMs || 1350)
    return () => window.clearTimeout(id)
  }, [state.screen, state.shiftIndex, shift.slamDelayMs])

  // Level 4 Capture magnet sweep animation
  useEffect(() => {
    if (state.screen !== 'capturing') return undefined
    sound.scan()
    const targetRect = folioRef.current?.getBoundingClientRect()
    const sourceRects = state.activeCards
      .map((card) => {
        const el = slipRefs.current[card.id]
        return el ? { label: card.title, rect: el.getBoundingClientRect() } : null
      })
      .filter(Boolean)
    flightRef.current?.flyCaptureAll(sourceRects, targetRect)

    const id = window.setTimeout(() => {
      sound.stamp()
      dispatch({ type: 'FINISH_CAPTURE' })
    }, 900)
    return () => window.clearTimeout(id)
  }, [state.screen, state.activeCards])

  // Level 4 optional 2-Pass Structured Briefing rotary press
  useEffect(() => {
    if (state.transferMode !== 'briefing' || state.briefingPass !== 1) return undefined
    sound.stamp()
    const id = window.setTimeout(() => {
      sound.stamp()
      dispatch({ type: 'COMPLETE_BRIEFING_PASS' })
    }, 850)
    return () => window.clearTimeout(id)
  }, [state.transferMode, state.briefingPass])

  // Bot reply typewriter stream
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
    const step = fullText.length > 120 ? 4 : 3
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

  // Discrete FX + Audio reactions tied to reducer events
  useEffect(() => {
    const ev = state.lastEvent
    if (!ev || ev.seq === lastEventRef.current) return
    lastEventRef.current = ev.seq

    if (ev.type === 'flood') {
      sound.flood()
      setChutePuffing(true)
      window.setTimeout(() => setChutePuffing(false), 650)
    } else if (ev.type === 'guillotine') {
      sound.guillotine()
      triggerShake()
      setGuillotineActive(true)
      flightRef.current?.burstShredStrips(caseRef.current?.getBoundingClientRect())
      window.setTimeout(() => setGuillotineActive(false), 1150)
    } else if (ev.type === 'fail') {
      sound.glitch()
      triggerShake()
    } else if (ev.type === 'success') {
      sound.success()
      sound.stamp()
      setArcKey((k) => k + 1)
      setConfettiKey((k) => k + 1)
    } else if (ev.type === 'victory_transfer') {
      sound.victory()
      setArcKey((k) => k + 1)
      setConfettiKey((k) => k + 1)
    }
  }, [state.lastEvent])

  useEffect(() => {
    if (state.screen === 'lose') sound.lose()
  }, [state.screen])

  const handleToggleMute = () => {
    setMuted((prev) => {
      const next = !prev
      sound.setMuted(next)
      return next
    })
  }

  const handleToggleCard = (cardId, sourceEl = null) => {
    if (locked || shift.mode !== 'manual') return
    const card = state.activeCards.find((c) => c.id === cardId)
    const wasSelected = Boolean(state.selected[cardId])
    const slipEl = sourceEl || slipRefs.current[cardId]
    const caseEl = caseRef.current

    if (slipEl && caseEl && card) {
      flightRef.current?.flySlip(
        wasSelected ? caseEl.getBoundingClientRect() : slipEl.getBoundingClientRect(),
        wasSelected ? slipEl.getBoundingClientRect() : caseEl.getBoundingClientRect(),
        card.title,
        wasSelected
      )
    }

    if (wasSelected) {
      sound.remove()
    } else {
      sound.drop(used / Math.max(1, shift.budget))
      triggerBounce()
    }
    dispatch({ type: 'TOGGLE_CARD', cardId })
  }

  const handleDropCard = (cardId) => {
    if (locked || shift.mode !== 'manual') return
    if (!state.selected[cardId]) {
      sound.drop(used / Math.max(1, shift.budget))
      triggerBounce()
    }
    dispatch({ type: 'SET_CARD_PACKED', cardId, packed: true })
  }

  const handleToggleCompress = (cardId, sourceEl = null) => {
    if (locked || shift.mode !== 'manual') return
    const card = state.activeCards.find((c) => c.id === cardId)
    const willCompress = state.selected[cardId] !== 'compressed'
    const isRisky = Boolean(willCompress && card?.compressed?.losesKeyDetail)
    sound.snip(isRisky)
    if (isRisky && sourceEl) {
      flightRef.current?.ejectScrap(
        sourceEl.getBoundingClientRect(),
        card.compressed.cutDetail
      )
    }
    dispatch({ type: 'TOGGLE_COMPRESS', cardId })
  }

  const handleStart = () => {
    sound.click(1.08)
    dispatch({ type: 'START' })
  }

  const handleJumpShift = (index) => {
    if (state.screen !== 'title' && index === state.shiftIndex) return
    sound.click(1.05)
    dispatch({ type: 'JUMP_TO_SHIFT', index })
  }

  const handleRequestHint = () => {
    sound.click(1.2)
    dispatch({ type: 'REQUEST_HINT' })
  }

  const stateRef = useRef(state)
  stateRef.current = state
  const toggleCardRef = useRef(handleToggleCard)
  toggleCardRef.current = handleToggleCard
  const streamingRef = useRef(isStreaming)
  streamingRef.current = isStreaming

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      const st = stateRef.current
      const sh = st.shifts[st.shiftIndex]
      const key = e.key.toLowerCase()

      if (key === 'm') {
        setMuted((prev) => {
          const next = !prev
          sound.setMuted(next)
          return next
        })
        return
      }
      if (st.screen === 'slam' && (key === 'enter' || key === ' ')) {
        e.preventDefault()
        sound.slam()
        dispatch({ type: 'FINISH_SLAM' })
        return
      }
      if (st.screen !== 'play') return

      if (key === 'h') {
        sound.click(1.15)
        dispatch({ type: 'REQUEST_HINT' })
        return
      }

      if (sh.mode === 'manual' && /^[1-9]$/.test(key)) {
        const card = st.activeCards[Number(key) - 1]
        if (card) toggleCardRef.current(card.id)
        return
      }

      if (key === 'c' && sh.mode === 'capture' && !st.snapshotSaved) {
        dispatch({ type: 'START_CAPTURE' })
        return
      }

      if (key === 'enter' && !e.shiftKey) {
        if (st.aiStream?.ok || st.loseReason) {
          dispatch({ type: 'ADVANCE_AFTER_STREAM' })
        } else if (
          sh.mode === 'manual' &&
          Object.keys(st.selected).length > 0 &&
          !streamingRef.current &&
          (!st.aiStream || (st.aiStream.ok === false && st.selectionDirty))
        ) {
          dispatch({ type: 'SEND_MANUAL' })
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  if (state.screen === 'title') {
    return (
      <div className="desk-root" style={{ '--dusk': 0.04 }}>
        <TitleOverlay onStart={handleStart} onJumpShift={handleJumpShift} />
      </div>
    )
  }

  if (state.screen === 'win' || state.screen === 'lose') {
    const levelsCleared = state.stats.levelsCleared || []
    const allCleared = state.shifts.every((s) => levelsCleared.includes(s.id))
    const hasManualRun = state.shifts.some(
      (s) => s.mode === 'manual' && levelsCleared.includes(s.id)
    )
    return (
      <div className="desk-root" style={{ '--dusk': dusk }}>
        <EndReceipt
          didWin={state.screen === 'win'}
          patience={state.patience}
          stats={state.stats}
          allCleared={allCleared}
          hasManualRun={hasManualRun}
          onRestart={() => dispatch({ type: 'RESTART' })}
          onRetryShift={() => dispatch({ type: 'RETRY_SHIFT' })}
          onJumpShift={handleJumpShift}
        />
      </div>
    )
  }

  const showFirstCue =
    shift.id === 1 && state.screen === 'play' && packedCount === 0 && !state.aiStream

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

        <main className="split-stage">
          <LeftChatPane
            shift={shift}
            cards={state.activeCards}
            selected={state.selected}
            shreddedIds={state.shreddedIds}
            hintCardId={showFirstCue ? 'goal' : state.hint?.cardId || null}
            screen={state.screen}
            snapshotSaved={state.snapshotSaved}
            locked={locked}
            chutePuffing={chutePuffing}
            registerSlipRef={registerSlipRef}
            onToggleCard={handleToggleCard}
            onToggleCompress={handleToggleCompress}
            onStartCapture={() => dispatch({ type: 'START_CAPTURE' })}
            onSkipSlam={() => {
              sound.slam()
              dispatch({ type: 'FINISH_SLAM' })
            }}
            onDragStart={() => sound.grab()}
          />

          <div className="stage-bridge" aria-hidden="true">
            <span className="bridge-rail" />
            <span className={`bridge-signpost${shift.mode === 'capture' ? ' is-capture' : ''}`}>
              {shift.mode === 'capture' ? (
                <Zap size={17} strokeWidth={2.5} />
              ) : (
                <ArrowRight size={17} strokeWidth={2.5} />
              )}
            </span>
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
            previewState={state.previewState}
            buildPct={state.buildPct}
            hint={state.hint}
            guillotineActive={guillotineActive}
            isBouncing={isBouncing}
            isLastShift={state.shiftIndex === state.shifts.length - 1}
            loseReason={state.loseReason}
            caseRef={caseRef}
            folioRef={folioRef}
            onDropCard={handleDropCard}
            onRemoveCard={handleToggleCard}
            onClearPacked={() => {
              sound.remove()
              dispatch({ type: 'CLEAR_PACKED' })
            }}
            onSendManual={() => dispatch({ type: 'SEND_MANUAL' })}
            onSetTransferMode={(mode) => {
              sound.click(mode === 'briefing' ? 1.18 : 1)
              dispatch({ type: 'SET_TRANSFER_MODE', mode })
            }}
            onSendSnapshot={(mode) => dispatch({ type: 'SEND_SNAPSHOT', mode })}
            onRequestHint={handleRequestHint}
            onAdvance={() => {
              sound.click(1.12)
              dispatch({ type: 'ADVANCE_AFTER_STREAM' })
            }}
          />
        </main>
      </div>

      {state.screen === 'play' && shift.mode === 'manual' && (
        <MobileActionBar
          shift={shift}
          used={used}
          packedCount={packedCount}
          isStreaming={isStreaming}
          resolved={locked}
          loseReason={state.loseReason}
          isLastShift={state.shiftIndex === state.shifts.length - 1}
          onSend={() => dispatch({ type: 'SEND_MANUAL' })}
          onAdvance={() => {
            sound.click(1.12)
            dispatch({ type: 'ADVANCE_AFTER_STREAM' })
          }}
        />
      )}

      <FlightLayer ref={flightRef} />
      <FxLayer event={state.lastEvent} arcKey={arcKey} confettiKey={confettiKey} />
    </div>
  )
}
