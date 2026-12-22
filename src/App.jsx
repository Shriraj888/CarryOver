import { useEffect, useRef, useState } from 'react'
import HudOverlay from './components/HudOverlay.jsx'
import LevelSelectOverlay from './components/LevelSelectOverlay.jsx'
import ReceiptOverlay from './components/ReceiptOverlay.jsx'
import TargetPickerOverlay from './components/TargetPickerOverlay.jsx'
import TitleOverlay from './components/TitleOverlay.jsx'
import { sound } from './game/audio.js'
import { LEVELS, TITLE_LEVEL } from './game/levels.js'
import { FIXED_DT, MAX_FRAME_DT, TAP_MAX_DIST, TAP_MAX_MS } from './game/puzzleConstants.js'
import {
  addSwipePoint,
  createPuzzleState,
  cutAtSegment,
  handleTap,
  stepPuzzle,
} from './game/puzzleEngine.js'
import { renderPuzzleGame, screenToWorld } from './game/puzzleRenderer.js'
import {
  countTotalStars,
  loadProgress,
  recordLevelStars,
  saveProgress,
} from './game/storage.js'

function snapshotHud(s) {
  return {
    phase: s.phase,
    chipsCollected: s.chipsCollected,
    collectedTags: s.collectedMeta.map((m) => m.tag),
    pipelineStage: s.pipelineStage,
    cuts: s.cuts,
    runTime: s.runTime,
    hintVisible: s.hintVisible,
    showTip: s.phase === 'play' && s.cuts === 0 && s.puffs === 0 && s.runTime < 6.0,
  }
}

export default function App() {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const screenRef = useRef('title') // 'title' | 'select' | 'pick' | 'play'
  const levelIdxRef = useRef(0)
  const targetIdRef = useRef(LEVELS[0].to)
  const pointerRef = useRef({
    active: false,
    id: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    dist: 0,
    startMs: 0,
  })
  const progressRef = useRef(loadProgress())

  const [screen, setScreen] = useState('title')
  const [levelIdx, setLevelIdx] = useState(0)
  const [selectedTarget, setSelectedTarget] = useState(LEVELS[0].to)
  const [muted, setMuted] = useState(sound.muted)
  const [progress, setProgress] = useState(() => progressRef.current)
  const [hud, setHud] = useState(() => snapshotHud(createPuzzleState(TITLE_LEVEL, { isTitle: true })))

  // Open the pre-level target AI picker over the live preview of the level
  const openTargetPicker = (idx, preferredTarget) => {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, idx))
    const lv = LEVELS[safeIdx]
    const nextTarget = preferredTarget || lv.to
    levelIdxRef.current = safeIdx
    setLevelIdx(safeIdx)
    targetIdRef.current = nextTarget
    setSelectedTarget(nextTarget)
    screenRef.current = 'pick'
    setScreen('pick')
    const st = createPuzzleState(lv, { isTitle: false, targetPersona: nextTarget })
    stateRef.current = st
    setHud(snapshotHud(st))
  }

  const startLevelPlay = (idx, targetId) => {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, idx))
    const chosen = targetId || targetIdRef.current || LEVELS[safeIdx].to
    levelIdxRef.current = safeIdx
    setLevelIdx(safeIdx)
    targetIdRef.current = chosen
    setSelectedTarget(chosen)
    screenRef.current = 'play'
    setScreen('play')
    const st = createPuzzleState(LEVELS[safeIdx], { isTitle: false, targetPersona: chosen })
    stateRef.current = st
    setHud(snapshotHud(st))
  }

  const goTitle = () => {
    screenRef.current = 'title'
    setScreen('title')
    const st = createPuzzleState(TITLE_LEVEL, { isTitle: true })
    stateRef.current = st
    setHud(snapshotHud(st))
  }

  const openLevels = () => {
    screenRef.current = 'select'
    setScreen('select')
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const initial = createPuzzleState(TITLE_LEVEL, { isTitle: true })
    stateRef.current = initial

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const onKeyDown = (e) => {
      if (e.code === 'KeyM') {
        const next = !sound.muted
        sound.setMuted(next)
        setMuted(next)
        return
      }
      if (e.code === 'Escape') {
        if (screenRef.current === 'play' || screenRef.current === 'pick') openLevels()
        else if (screenRef.current === 'select') goTitle()
        return
      }
      if (screenRef.current === 'pick' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault()
        sound.click(1.1)
        startLevelPlay(levelIdxRef.current, targetIdRef.current)
        return
      }
      if (screenRef.current !== 'play') return
      const st = stateRef.current
      if (!st) return
      if (e.code === 'KeyR') {
        sound.click(0.95)
        startLevelPlay(levelIdxRef.current, targetIdRef.current)
      } else if (e.code === 'KeyH') {
        sound.click(1.05)
        st.hintVisible = !st.hintVisible
        setHud(snapshotHud(st))
      } else if ((e.code === 'Space' || e.code === 'Enter') && st.phase === 'win') {
        e.preventDefault()
        if (levelIdxRef.current < LEVELS.length - 1) {
          openTargetPicker(levelIdxRef.current + 1)
        } else {
          openLevels()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)

    let rafId = 0
    let lastTs = performance.now()
    let accumulator = 0
    let hudTick = 0
    let titleLaunchPending = false
    let titleLaunchTimer = 0
    let winRecordedForState = null

    const loop = (ts) => {
      const rawDt = Math.min(MAX_FRAME_DT, Math.max(0, (ts - lastTs) / 1000))
      lastTs = ts
      accumulator += rawDt

      const st = stateRef.current
      if (st) {
        while (accumulator >= FIXED_DT) {
          // Pause rope drops & glitch bugs while choosing a target AI, keeping live preview bouncy
          if (screenRef.current !== 'pick') {
            stepPuzzle(st, FIXED_DT)
          } else {
            st.time += FIXED_DT
            st.target.bounceY *= 0.84
          }

          for (const ev of st.events) {
            if (ev.name === 'cutTitle') {
              titleLaunchPending = true
              titleLaunchTimer = 0.42
            } else {
              sound.playEvent(ev)
            }
          }

          // Snappy Cut-the-Rope auto-reset after failure burst (keeps chosen AI!)
          if (screenRef.current === 'play' && st.phase === 'lose') {
            startLevelPlay(levelIdxRef.current, targetIdRef.current)
            accumulator = 0
            break
          }

          // Save earned stars cleanly once per level clear
          if (screenRef.current === 'play' && st.phase === 'win' && winRecordedForState !== st) {
            winRecordedForState = st
            const updated = recordLevelStars(progressRef.current, st.levelId, st.chipsCollected)
            progressRef.current = updated
            setProgress(updated)
            setHud(snapshotHud(st))
          }

          // Swiping the live title twine opens Level 1's Target AI picker
          if (titleLaunchPending) {
            titleLaunchTimer -= FIXED_DT
            if (titleLaunchTimer <= 0) {
              titleLaunchPending = false
              openTargetPicker(0)
              accumulator = 0
              break
            }
          }

          accumulator -= FIXED_DT
        }

        renderPuzzleGame(ctx, window.innerWidth, window.innerHeight, stateRef.current)

        hudTick += rawDt
        if (hudTick >= 0.08) {
          hudTick = 0
          setHud(snapshotHud(stateRef.current))
        }
      }

      rafId = window.requestAnimationFrame(loop)
    }

    rafId = window.requestAnimationFrame(loop)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const onPointerDown = (e) => {
    const st = stateRef.current
    if (!st || screenRef.current === 'select' || screenRef.current === 'pick') return
    if (st.phase !== 'play' && st.phase !== 'title') return
    const rect = canvasRef.current.getBoundingClientRect()
    const pt = screenToWorld(e.clientX, e.clientY, rect)
    canvasRef.current.setPointerCapture?.(e.pointerId)
    pointerRef.current = {
      active: true,
      id: e.pointerId,
      startX: pt.x,
      startY: pt.y,
      lastX: pt.x,
      lastY: pt.y,
      dist: 0,
      startMs: performance.now(),
    }
    addSwipePoint(st, pt.x, pt.y)
  }

  const onPointerMove = (e) => {
    const p = pointerRef.current
    const st = stateRef.current
    if (!p.active || !st || p.id !== e.pointerId) return
    const rect = canvasRef.current.getBoundingClientRect()
    const pt = screenToWorld(e.clientX, e.clientY, rect)
    const segLen = Math.hypot(pt.x - p.lastX, pt.y - p.lastY)
    if (segLen < 2.2) return
    p.dist += segLen
    addSwipePoint(st, pt.x, pt.y)
    if (p.dist >= 6) {
      cutAtSegment(st, p.lastX, p.lastY, pt.x, pt.y)
    }
    p.lastX = pt.x
    p.lastY = pt.y
  }

  const onPointerUp = (e) => {
    const p = pointerRef.current
    const st = stateRef.current
    if (!p.active || p.id !== e.pointerId) return
    p.active = false
    if (!st || screenRef.current !== 'play' || st.phase !== 'play') return
    const elapsed = performance.now() - p.startMs
    if (p.dist < TAP_MAX_DIST && elapsed < TAP_MAX_MS) {
      const rect = canvasRef.current.getBoundingClientRect()
      const pt = screenToWorld(e.clientX, e.clientY, rect)
      handleTap(st, pt.x, pt.y)
    }
  }

  const handleToggleMute = () => {
    const next = !muted
    sound.setMuted(next)
    setMuted(next)
  }

  const handleToggleHint = () => {
    const st = stateRef.current
    if (!st) return
    sound.click(1.05)
    st.hintVisible = !st.hintVisible
    setHud(snapshotHud(st))
  }

  const handleToggleUnlockAll = () => {
    sound.click(1.08)
    const next = {
      ...progressRef.current,
      unlockedAll: !progressRef.current.unlockedAll,
    }
    progressRef.current = next
    saveProgress(next)
    setProgress(next)
  }

  const handlePickTargetLive = (id) => {
    sound.click(1.08)
    targetIdRef.current = id
    setSelectedTarget(id)
    const st = stateRef.current
    if (st) {
      st.target.persona = id
      st.target.bounceY = -10
    }
  }

  const currentLevel = LEVELS[levelIdx]
  const totalStars = countTotalStars(progress, LEVELS.length)
  const maxStars = LEVELS.length * 3

  return (
    <div className="cut-root">
      <canvas
        ref={canvasRef}
        className="cut-canvas"
        aria-label="CarryOver Cut the Context physics puzzle canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      {screen === 'title' && (
        <TitleOverlay
          totalStars={totalStars}
          maxStars={maxStars}
          onPlay={() => {
            sound.click(1.1)
            openTargetPicker(0)
          }}
          onOpenLevels={openLevels}
        />
      )}

      {screen === 'select' && (
        <LevelSelectOverlay
          levels={LEVELS}
          progress={progress}
          onSelectLevel={(idx) => {
            sound.click(1.08)
            openTargetPicker(idx)
          }}
          onToggleUnlockAll={handleToggleUnlockAll}
          onBack={goTitle}
        />
      )}

      {screen === 'pick' && (
        <TargetPickerOverlay
          level={currentLevel}
          totalLevels={LEVELS.length}
          selectedId={selectedTarget}
          onSelect={handlePickTargetLive}
          onStart={() => {
            sound.click(1.14)
            startLevelPlay(levelIdx, selectedTarget)
          }}
          onBack={openLevels}
        />
      )}

      {screen === 'play' && (
        <HudOverlay
          hud={hud}
          level={currentLevel}
          targetId={selectedTarget}
          totalLevels={LEVELS.length}
          muted={muted}
          onToggleHint={handleToggleHint}
          onRestart={() => {
            sound.click(0.95)
            startLevelPlay(levelIdx, selectedTarget)
          }}
          onToggleMute={handleToggleMute}
          onOpenLevels={openLevels}
          onChangeTarget={() => {
            sound.click(1.05)
            openTargetPicker(levelIdx, selectedTarget)
          }}
        />
      )}

      {screen === 'play' && hud.phase === 'win' && (
        <ReceiptOverlay
          isFinale={levelIdx === LEVELS.length - 1}
          level={currentLevel}
          targetId={selectedTarget}
          chipsCollected={hud.chipsCollected}
          collectedTags={hud.collectedTags}
          cuts={hud.cuts}
          runTime={hud.runTime}
          totalStars={totalStars}
          maxStars={maxStars}
          onReplay={() => {
            sound.click(1.0)
            startLevelPlay(levelIdx, selectedTarget)
          }}
          onNext={() => {
            sound.click(1.12)
            openTargetPicker(levelIdx + 1)
          }}
          onLevels={openLevels}
        />
      )}
    </div>
  )
}
