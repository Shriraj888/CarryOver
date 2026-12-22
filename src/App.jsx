import { useEffect, useRef, useState } from 'react'
import HudOverlay from './components/HudOverlay.jsx'
import LevelSelectOverlay from './components/LevelSelectOverlay.jsx'
import ProblemModal from './components/ProblemModal.jsx'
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
  setScrapperSpeed,
  skipScrapper,
  stepPuzzle,
} from './game/puzzleEngine.js'
import { BOX } from './game/puzzleConstants.js'
import { computeViewportTransform, mapWorldY, renderPuzzleGame, screenToWorld, shouldShowDeskPanels } from './game/puzzleRenderer.js'
import {
  countTotalStars,
  loadProgress,
  recordLevelStars,
  recordScrapComplete,
  saveProgress,
} from './game/storage.js'

function computeRopeDockWorldPos(level) {
  const ropes = level?.ropes || []
  if (!ropes.length) return { x: 768, y: 138 }
  const xs = ropes.map((r) => r.ax)
  const hookXs = (level?.hooks || []).filter((h) => h.y < 280).map((h) => h.x)
  const maxAnchorX = Math.max(...xs, ...hookXs)
  const minAnchorX = Math.min(...xs)
  // Place right beside the rope cluster inside the open kraft box area
  if (maxAnchorX <= 760) {
    return { x: Math.min(936, maxAnchorX + 96), y: 132 }
  }
  return { x: Math.max(170, minAnchorX - 238), y: 132 }
}

function snapshotHud(s) {
  return {
    phase: s.phase,
    mode: s.mode || 'traditional',
    scrapStage: s.scrapper?.stage || 'idle',
    chipsCollected: s.chipsCollected,
    collectedTags: s.collectedMeta.map((m) => m.tag),
    chipStatuses: (s.chips || []).map((c) => ({
      id: c.id,
      label: c.label,
      detail: c.detail,
      collected: Boolean(c.collected),
      fill: c.fill,
    })),
    scrapeProgress: s.scrapeProgress ?? 0,
    injectProgress: s.injectProgress ?? 0,
    pipelineStage: s.pipelineStage,
    cuts: s.cuts,
    runTime: s.runTime,
    hintVisible: s.hintVisible,
    showTip: s.mode !== 'scrap' && s.phase === 'play' && s.cuts === 0 && s.puffs === 0 && s.runTime < 6.0,
  }
}

export default function App() {
  const canvasRef = useRef(null)
  const stateRef = useRef(null)
  const screenRef = useRef('title') // 'title' | 'select' | 'pick' | 'play'
  const levelIdxRef = useRef(0)
  const sourceIdRef = useRef(LEVELS[0].from)
  const targetIdRef = useRef(LEVELS[0].to)
  const modeRef = useRef('traditional') // 'traditional' | 'scrap'
  const approachPromptRef = useRef(false)
  const scrapSpeedRef = useRef(1)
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
  const [selectedSource, setSelectedSource] = useState(LEVELS[0].from)
  const [selectedTarget, setSelectedTarget] = useState(LEVELS[0].to)
  const [mode, setMode] = useState('traditional')
  const [problemOpen, setProblemOpen] = useState(false)
  const [approachPrompt, setApproachPrompt] = useState(false)
  const [scrapSpeed, setScrapSpeed] = useState(1)
  const [muted, setMuted] = useState(sound.muted)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }))
  const [progress, setProgress] = useState(() => progressRef.current)
  const [hud, setHud] = useState(() => snapshotHud(createPuzzleState(TITLE_LEVEL, { isTitle: true })))

  // Open the pre-level preview & source/target/mode picker over the live preview canvas
  const openTargetPicker = (idx, preferredTarget, preferredMode = 'traditional', preferredSource) => {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, idx))
    const lv = LEVELS[safeIdx]
    const nextSource = preferredSource || lv.from
    const nextTarget = preferredTarget || lv.to
    const nextMode = preferredMode === 'scrap' ? 'scrap' : 'traditional'
    levelIdxRef.current = safeIdx
    setLevelIdx(safeIdx)
    sourceIdRef.current = nextSource
    setSelectedSource(nextSource)
    targetIdRef.current = nextTarget
    setSelectedTarget(nextTarget)
    modeRef.current = nextMode
    setMode(nextMode)
    screenRef.current = 'pick'
    setScreen('pick')
    const st = createPuzzleState(lv, {
      isTitle: false,
      sourcePersona: nextSource,
      targetPersona: nextTarget,
      mode: nextMode,
    })
    setScrapperSpeed(st, scrapSpeedRef.current)
    stateRef.current = st
    setHud(snapshotHud(st))
  }

  const startLevelPlay = (
    idx,
    targetId,
    playMode,
    sourceId,
    { withIntro = true, askApproach = false } = {}
  ) => {
    const safeIdx = Math.max(0, Math.min(LEVELS.length - 1, idx))
    const chosenSource = sourceId || sourceIdRef.current || LEVELS[safeIdx].from
    const chosen = targetId || targetIdRef.current || LEVELS[safeIdx].to
    const nextMode = playMode === 'scrap' || (playMode == null && modeRef.current === 'scrap')
      ? 'scrap'
      : 'traditional'
    levelIdxRef.current = safeIdx
    setLevelIdx(safeIdx)
    sourceIdRef.current = chosenSource
    setSelectedSource(chosenSource)
    targetIdRef.current = chosen
    setSelectedTarget(chosen)
    modeRef.current = nextMode
    setMode(nextMode)
    approachPromptRef.current = Boolean(askApproach)
    setApproachPrompt(Boolean(askApproach))
    screenRef.current = 'play'
    setScreen('play')
    const st = createPuzzleState(LEVELS[safeIdx], {
      isTitle: false,
      sourcePersona: chosenSource,
      targetPersona: chosen,
      mode: nextMode,
      playIntro: withIntro,
    })
    setScrapperSpeed(st, scrapSpeedRef.current)
    stateRef.current = st
    setHud(snapshotHud(st))
  }

  const goTitle = () => {
    screenRef.current = 'title'
    setScreen('title')
    modeRef.current = 'traditional'
    setMode('traditional')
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
      setViewport({ w: window.innerWidth, h: window.innerHeight })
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
        startLevelPlay(levelIdxRef.current, targetIdRef.current, modeRef.current, sourceIdRef.current)
        return
      }
      if (screenRef.current !== 'play') return
      const st = stateRef.current
      if (!st) return
      if (e.code === 'KeyR') {
        sound.click(0.95)
        startLevelPlay(levelIdxRef.current, targetIdRef.current, modeRef.current, sourceIdRef.current)
      } else if (e.code === 'KeyH' && modeRef.current === 'traditional') {
        sound.click(1.05)
        st.hintVisible = !st.hintVisible
        setHud(snapshotHud(st))
      } else if ((e.code === 'Space' || e.code === 'Enter') && st.phase === 'win') {
        e.preventDefault()
        if (levelIdxRef.current < LEVELS.length - 1) {
          openTargetPicker(levelIdxRef.current + 1, undefined, 'traditional')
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
          // Pause physics while picking route or choosing Traditional/Scrapper approach (intro still animates!)
          const pauseForApproach =
            screenRef.current === 'play' && approachPromptRef.current && st.phase === 'play'
          if (screenRef.current !== 'pick' && !pauseForApproach) {
            stepPuzzle(st, FIXED_DT)
          } else {
            st.time += FIXED_DT
            st.target.bounceY *= 0.84
            st.capsule.squashX += (1 - st.capsule.squashX) * 0.16
            st.capsule.squashY += (1 - st.capsule.squashY) * 0.16
            if (st.scrapper?.active) {
              st.scrapper.hoverPhase += FIXED_DT * 3.8
            }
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
            startLevelPlay(levelIdxRef.current, targetIdRef.current, modeRef.current, sourceIdRef.current)
            accumulator = 0
            break
          }

          // Save earned stars (Part 1) or Scrap completion (Part 2) cleanly once per clear
          if (screenRef.current === 'play' && st.phase === 'win' && winRecordedForState !== st) {
            winRecordedForState = st
            let updated
            if (st.mode === 'scrap') {
              updated = recordScrapComplete(progressRef.current, st.levelId)
            } else {
              updated = recordLevelStars(progressRef.current, st.levelId, st.chipsCollected, {
                chips: st.chipsCollected,
                cuts: st.cuts,
                time: st.runTime,
              })
            }
            progressRef.current = updated
            setProgress(updated)
            setHud(snapshotHud(st))
          }

          // Swiping the live title twine opens Level 1's Part 1 preview
          if (titleLaunchPending) {
            titleLaunchTimer -= FIXED_DT
            if (titleLaunchTimer <= 0) {
              titleLaunchPending = false
              openTargetPicker(0, undefined, 'traditional')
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
    if (st.mode === 'scrap' || approachPromptRef.current) return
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
    if (!p.active || !st || p.id !== e.pointerId || st.mode === 'scrap' || approachPromptRef.current) return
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
    if (!p.active || !st || p.id !== e.pointerId) return
    p.active = false
    if (st.mode === 'scrap' || screenRef.current !== 'play' || st.phase !== 'play') return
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

  const handleToggleScrapSpeed = () => {
    const next = scrapSpeedRef.current >= 2 ? 1 : 2
    scrapSpeedRef.current = next
    setScrapSpeed(next)
    if (stateRef.current) setScrapperSpeed(stateRef.current, next)
    sound.click(next >= 2 ? 1.18 : 0.96)
  }

  const handleSkipScrapper = () => {
    const st = stateRef.current
    if (!st || st.mode !== 'scrap') return
    sound.click(1.1)
    skipScrapper(st)
    const updated = recordScrapComplete(progressRef.current, st.levelId)
    progressRef.current = updated
    setProgress(updated)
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

  const handlePickSourceLive = (id) => {
    sound.click(1.04)
    sourceIdRef.current = id
    setSelectedSource(id)
    const st = stateRef.current
    if (st) {
      st.sourcePersona = id
      st.capsule.squashX = 1.22
      st.capsule.squashY = 0.82
    }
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
  const currentManualStats = progress.manualBest?.[currentLevel.id] || null
  const totalStars = countTotalStars(progress, LEVELS.length)
  const maxStars = LEVELS.length * 3

  // Project the Approach buttons right beside the rope in screen pixels (clamped safely on screen).
  // On compact tablets/phones, ropeBtnPos is null so the dock locks neatly at the bottom center.
  const ropeWorld = computeRopeDockWorldPos(currentLevel)
  const vpTx = computeViewportTransform(viewport.w, viewport.h)
  const showDesktopPanels = shouldShowDeskPanels(viewport.w, viewport.h)
  const boxTopPx = Math.round(mapWorldY(BOX.y, vpTx.yStretch) * vpTx.scale + vpTx.offsetY)
  const boxBotPx = Math.round(mapWorldY(BOX.y + BOX.h, vpTx.yStretch) * vpTx.scale + vpTx.offsetY)
  const showMobileAiCards = !showDesktopPanels && viewport.h >= 560 && boxTopPx >= 115 && viewport.h - boxBotPx >= 180
  const ropeBtnPos =
    showDesktopPanels && viewport.h >= 520
      ? {
          x: Math.round(Math.max(12, Math.min(viewport.w - 162, ropeWorld.x * vpTx.scale + vpTx.offsetX))),
          y: Math.round(Math.max(66, Math.min(viewport.h - 150, ropeWorld.y * vpTx.scale + vpTx.offsetY))),
        }
      : null

  return (
    <div className="cut-root">
      <canvas
        ref={canvasRef}
        className={`cut-canvas${mode === 'scrap' && screen === 'play' ? ' is-scrap' : ''}`}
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
            setProblemOpen(false)
            openTargetPicker(0, undefined, 'traditional')
          }}
          onOpenLevels={() => {
            setProblemOpen(false)
            openLevels()
          }}
          onOpenProblem={() => {
            sound.click(1.06)
            setProblemOpen(true)
          }}
        />
      )}

      {problemOpen && (
        <ProblemModal
          onClose={() => {
            sound.click(0.96)
            setProblemOpen(false)
          }}
          onPlay={() => {
            sound.click(1.12)
            setProblemOpen(false)
            openTargetPicker(0, undefined, 'traditional')
          }}
        />
      )}

      {screen === 'select' && (
        <LevelSelectOverlay
          levels={LEVELS}
          progress={progress}
          onSelectLevel={(idx) => {
            sound.click(1.08)
            openTargetPicker(idx, undefined, 'traditional')
          }}
          onToggleUnlockAll={handleToggleUnlockAll}
          onBack={goTitle}
        />
      )}

      {screen === 'pick' && (
        <TargetPickerOverlay
          level={currentLevel}
          totalLevels={LEVELS.length}
          sourceId={selectedSource}
          selectedId={selectedTarget}
          onSelectSource={handlePickSourceLive}
          onSelect={handlePickTargetLive}
          onStart={() => {
            sound.click(1.14)
            startLevelPlay(levelIdx, selectedTarget, 'traditional', selectedSource, {
              withIntro: true,
              askApproach: true,
            })
          }}
          onBack={openLevels}
        />
      )}

      {screen === 'play' && (
        <HudOverlay
          hud={hud}
          level={currentLevel}
          sourceId={selectedSource}
          targetId={selectedTarget}
          mode={mode}
          approachPrompt={approachPrompt && hud.phase === 'play'}
          ropeBtnPos={ropeBtnPos}
          showMobileAiCards={showMobileAiCards}
          boxTopPx={boxTopPx}
          boxBotPx={boxBotPx}
          totalLevels={LEVELS.length}
          muted={muted}
          scrapSpeed={scrapSpeed}
          onToggleHint={handleToggleHint}
          onToggleScrapSpeed={handleToggleScrapSpeed}
          onSkipScrapper={handleSkipScrapper}
          onSwitchMode={(nextMode) => {
            sound.click(nextMode === 'scrap' ? 1.12 : 1.0)
            const wasPrompt = approachPromptRef.current
            approachPromptRef.current = false
            setApproachPrompt(false)
            // Keep the just-plotted board intact when confirming Traditional right after the intro!
            if (wasPrompt && nextMode === 'traditional' && modeRef.current === 'traditional') {
              return
            }
            startLevelPlay(levelIdx, selectedTarget, nextMode, selectedSource, {
              withIntro: false,
              askApproach: false,
            })
          }}
          onRestart={() => {
            sound.click(0.95)
            startLevelPlay(levelIdx, selectedTarget, mode, selectedSource)
          }}
          onToggleMute={handleToggleMute}
          onOpenLevels={openLevels}
          onChangeTarget={() => {
            sound.click(1.05)
            openTargetPicker(levelIdx, selectedTarget, mode, selectedSource)
          }}
        />
      )}

      {screen === 'play' && hud.phase === 'win' && (
        <ReceiptOverlay
          isFinale={levelIdx === LEVELS.length - 1}
          mode={mode}
          level={currentLevel}
          sourceId={selectedSource}
          targetId={selectedTarget}
          chipsCollected={hud.chipsCollected}
          collectedTags={hud.collectedTags}
          cuts={hud.cuts}
          runTime={hud.runTime}
          manualStats={currentManualStats}
          totalStars={totalStars}
          maxStars={maxStars}
          onReplay={() => {
            sound.click(1.0)
            startLevelPlay(levelIdx, selectedTarget, mode, selectedSource)
          }}
          onTryScrap={() => {
            sound.click(1.12)
            startLevelPlay(levelIdx, selectedTarget, 'scrap', selectedSource, { withIntro: false })
          }}
          onTryTraditional={() => {
            sound.click(1.02)
            startLevelPlay(levelIdx, selectedTarget, 'traditional', selectedSource, { withIntro: false })
          }}
          onNext={() => {
            sound.click(1.12)
            openTargetPicker(levelIdx + 1, undefined, 'traditional')
          }}
          onLevels={openLevels}
        />
      )}
    </div>
  )
}
