import {
  AIR_DRAG,
  AIR_FORCE,
  AIR_HALF_ANGLE,
  AIR_PUFF_SEC,
  AIR_RANGE,
  BOX,
  BUBBLE_BUOYANCY,
  BUBBLE_DEFAULT_RADIUS,
  BUBBLE_DRAG,
  BUMPER_RESTITUTION,
  CAPSULE_RADIUS,
  CHIP_COLLECT_DIST,
  CHIP_META,
  CHIP_RADIUS,
  FAIL_DELAY_SEC,
  FIXED_DT,
  GRAVITY,
  HAZARD_HIT_SCALE,
  HOOK_DEFAULT_RING,
  MAX_CAPSULE_SPEED,
  PALETTE,
  ROPE_MAX_NODES,
  ROPE_MIN_NODES,
  ROPE_NODE_DAMP,
  ROPE_SEG_TARGET,
  SOLVER_ITERS,
  SUBSTEPS,
  TARGET_CATCH_RADIUS,
  TARGET_DETECT_RADIUS,
} from './puzzleConstants.js'

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v))
}

function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay)
}

// Segment-segment intersection test returning parameter t along rope segment (c -> d) or null.
export function segmentIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const rX = bx - ax
  const rY = by - ay
  const sX = dx - cx
  const sY = dy - cy
  const denom = rX * sY - rY * sX
  if (Math.abs(denom) < 1e-6) return null
  const qpX = cx - ax
  const qpY = cy - ay
  const t = (qpX * sY - qpY * sX) / denom
  const u = (qpX * rY - qpY * rX) / denom
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) {
    return {
      u, // position along (c -> d)
      x: cx + u * sX,
      y: cy + u * sY,
    }
  }
  return null
}

// Distance from point (px, py) to segment (ax, ay) -> (bx, by)
function closestPointOnSegment(px, py, ax, ay, bx, by) {
  const abX = bx - ax
  const abY = by - ay
  const lenSq = abX * abX + abY * abY
  if (lenSq < 1e-6) return { x: ax, y: ay, t: 0, d: dist(px, py, ax, ay) }
  const t = clamp(((px - ax) * abX + (py - ay) * abY) / lenSq, 0, 1)
  const cx = ax + abX * t
  const cy = ay + abY * t
  return { x: cx, y: cy, t, d: dist(px, py, cx, cy) }
}

// Capsule-vs-oriented-box distance check (centered rect rotated by angle rad)
function circleHitsOBB(cx, cy, cr, rx, ry, rw, rh, angle = 0) {
  const dx = cx - rx
  const dy = cy - ry
  const cos = Math.cos(-angle)
  const sin = Math.sin(-angle)
  const lx = dx * cos - dy * sin
  const ly = dx * sin + dy * cos
  const hx = rw / 2
  const hy = rh / 2
  const qx = clamp(lx, -hx, hx)
  const qy = clamp(ly, -hy, hy)
  const ex = lx - qx
  const ey = ly - qy
  return ex * ex + ey * ey <= cr * cr
}

function makeRopeNodes(ax, ay, bx, by, length) {
  const count = clamp(Math.round(length / ROPE_SEG_TARGET), ROPE_MIN_NODES, ROPE_MAX_NODES)
  const segLen = length / count
  const d = dist(ax, ay, bx, by)
  const slack = Math.max(0, length - d)
  const nodes = []
  for (let i = 0; i <= count; i += 1) {
    const t = i / count
    const sag = Math.sin(t * Math.PI) * Math.min(48, slack * 0.65)
    const x = ax + (bx - ax) * t
    const y = ay + (by - ay) * t + sag
    nodes.push({ x, y, px: x, py: y })
  }
  return { nodes, segLen }
}

function emit(state, name, data = {}) {
  state.events.push({ name, ...data })
}

function addShake(state, amt) {
  state.shake = Math.min(14, Math.max(state.shake, amt))
}

function spawnParticles(state, x, y, count, color, altColor = PALETTE.paper, speed = 220, gravity = 480) {
  for (let i = 0; i < count; i += 1) {
    if (state.particles.length > 260) break
    const a = Math.random() * Math.PI * 2
    const m = speed * (0.35 + Math.random() * 0.85)
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * m,
      vy: Math.sin(a) * m - 40,
      size: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 14,
      color: i % 2 === 0 ? color : altColor,
      life: 0.4 + Math.random() * 0.45,
      maxLife: 0.85,
      gravity,
      shape: i % 3 === 0 ? 'circle' : 'rect',
    })
  }
}

function spawnPopup(state, x, y, text, bg = PALETTE.brassLight, fg = PALETTE.ink, scale = 1) {
  state.popups.push({
    x,
    y,
    vy: -68,
    text,
    bg,
    fg,
    scale,
    life: 0.95,
    maxLife: 0.95,
  })
}

function orderChipsForScrapper(chips, startX, startY) {
  const remaining = [...chips]
  const ordered = []
  let cx = startX
  let cy = startY
  while (remaining.length > 0) {
    let bestIdx = 0
    let bestD = Infinity
    for (let i = 0; i < remaining.length; i += 1) {
      const d = dist(cx, cy, remaining[i].x, remaining[i].y)
      if (d < bestD) {
        bestD = d
        bestIdx = i
      }
    }
    const [picked] = remaining.splice(bestIdx, 1)
    ordered.push(picked)
    cx = picked.x
    cy = picked.y
  }
  return ordered
}

export function createPuzzleState(levelDef, { isTitle = false, targetPersona, sourcePersona, mode = 'traditional', playIntro = false } = {}) {
  const capX = levelDef.capsule.x
  const capY = levelDef.capsule.y
  const effectiveMode = isTitle ? 'traditional' : mode === 'scrap' ? 'scrap' : 'traditional'
  const effectiveSource = sourcePersona || levelDef.from || 'claude'
  const runIntro = Boolean(playIntro && !isTitle)

  const ropes = (levelDef.ropes || []).map((r, i) => {
    const d = dist(r.ax, r.ay, capX, capY)
    const length = r.length != null ? Math.max(r.length, d) : d + 8
    const { nodes, segLen } = makeRopeNodes(r.ax, r.ay, capX, capY, length)
    return {
      id: r.id || `r${i + 1}`,
      ax: r.ax,
      ay: r.ay,
      length,
      segLen,
      nodes,
      cut: false,
      stress: 0,
      isAuto: false,
    }
  })

  const hooks = (levelDef.hooks || []).map((h, i) => ({
    id: h.id || `h${i + 1}`,
    x: h.x,
    y: h.y,
    ringRadius: h.ringRadius ?? HOOK_DEFAULT_RING,
    maxLen: h.maxLen ?? 175,
    state: 'idle', // 'idle' | 'attached' | 'spent'
    ropeId: null,
  }))

  const airs = (levelDef.airs || []).map((a, i) => ({
    id: a.id || `a${i + 1}`,
    x: a.x,
    y: a.y,
    angle: a.angle ?? 0, // radians, 0 = right, PI = left, -PI/2 = up
    range: a.range ?? AIR_RANGE,
    halfAngle: a.halfAngle ?? AIR_HALF_ANGLE,
    force: a.force ?? AIR_FORCE,
    puffTimer: 0,
    squash: 0,
  }))

  const bubbles = (levelDef.bubbles || []).map((b, i) => ({
    id: b.id || `b${i + 1}`,
    x: b.x,
    y: b.y,
    baseX: b.x,
    baseY: b.y,
    r: b.r ?? BUBBLE_DEFAULT_RADIUS,
    state: 'idle', // 'idle' | 'captured' | 'popped'
    bobPhase: i * 1.4,
    pulse: 0,
  }))

  const bumpers = (levelDef.bumpers || []).map((p, i) => ({
    id: p.id || `p${i + 1}`,
    ax: p.ax,
    ay: p.ay,
    bx: p.bx,
    by: p.by,
    restitution: p.restitution ?? BUMPER_RESTITUTION,
    recoil: 0,
    normalX: 0,
    normalY: -1,
  }))

  const hazards = (levelDef.hazards || []).map((hz, i) => ({
    id: hz.id || `hz${i + 1}`,
    type: hz.type || 'spike', // 'spike' | 'shredder'
    label: hz.label || (hz.type === 'shredder' ? 'context window full' : '429'),
    x: hz.x ?? hz.ax ?? 0,
    y: hz.y ?? hz.ay ?? 0,
    w: hz.w ?? 96,
    h: hz.h ?? 26,
    angle: hz.angle ?? 0,
    ax: hz.ax ?? hz.x ?? 0,
    ay: hz.ay ?? hz.y ?? 0,
    bx: hz.bx ?? hz.x ?? 0,
    by: hz.by ?? hz.y ?? 0,
    period: hz.period ?? 3.2,
    phase: hz.phase ?? 0,
    r: hz.r ?? 30,
  }))

  const bugs = (levelDef.bugs || []).map((bg, i) => ({
    id: bg.id || `bg${i + 1}`,
    ropeId: bg.ropeId,
    progress: bg.start ?? 0.08,
    speed: bg.speed ?? 52, // px/s along the rope
    state: 'climbing', // 'climbing' | 'falling' | 'ate'
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rot: 0,
    legPhase: i * 1.1,
  }))

  // Initialize bug coordinates on their ropes
  for (const bg of bugs) {
    const rp = ropes.find((r) => r.id === bg.ropeId)
    if (rp) {
      const pt = sampleRopePoint(rp.nodes, bg.progress)
      bg.x = pt.x
      bg.y = pt.y
    }
  }

  const chips = (levelDef.chips || []).map((c, i) => {
    const meta = CHIP_META[c.tag] || CHIP_META.goal
    return {
      id: c.id || `c${i + 1}`,
      tag: meta.tag,
      label: meta.label,
      detail: meta.detail,
      fill: meta.fill,
      x: c.x,
      y: c.y,
      r: CHIP_RADIUS,
      collected: false,
      flyTimer: 0,
      bobPhase: i * 1.7,
      plotScale: runIntro ? 0 : 1,
      plotVisible: !runIntro,
    }
  })

  const orderedChipIds = orderChipsForScrapper(chips, capX, capY).map((c) => c.id)
  const introPlots = runIntro
    ? [
        {
          kind: 'capsule',
          chipId: null,
          fromX: 28,
          fromY: 310,
          toX: capX,
          toY: capY,
          delay: 0.0,
          dur: 0.42,
          landed: false,
          label: 'con_01',
          color: PALETTE.brassLight,
        },
        ...chips.map((c, idx) => ({
          kind: 'chip',
          chipId: c.id,
          fromX: 28,
          fromY: 266 + idx * 42,
          toX: c.x,
          toY: c.y,
          delay: 0.12 + idx * 0.1,
          dur: 0.4,
          landed: false,
          label: c.label,
          color: c.fill,
        })),
      ]
    : []

  return {
    levelId: levelDef.id,
    level: levelDef,
    isTitle,
    sourcePersona: effectiveSource,
    mode: effectiveMode, // 'traditional' | 'scrap'
    phase: isTitle ? 'title' : runIntro ? 'intro_scrape' : 'play', // 'title' | 'intro_scrape' | 'intro_plot' | 'play' | 'eating' | 'win' | 'failing' | 'lose'
    time: 0,
    runTime: 0,
    introTimer: 0,
    introStartedSound: false,
    introPlots,
    capsulePlotVisible: !runIntro,
    capsulePlotScale: runIntro ? 0 : 1,
    ropeReveal: runIntro ? 0 : 1,
    cuts: 0,
    puffs: 0,
    chipsCollected: 0,
    collectedMeta: [],
    scrapeProgress: isTitle ? 1 : 0,
    injectProgress: 0,
    pipelineStage: isTitle ? 'carry' : 'scrape', // 'scrape' | 'carry' | 'inject' | 'done'
    scrapper: {
      active: effectiveMode === 'scrap',
      stage: effectiveMode === 'scrap' ? (runIntro ? 'grab' : 'scan') : 'idle', // 'idle' | 'scan' | 'grab' | 'collect' | 'inject' | 'done'
      stageTimer: 0,
      speedMult: 1,
      x: 15,
      y: 250,
      startX: 15,
      startY: 250,
      angle: 0,
      hoverPhase: 0,
      clawOpen: 1,
      beamActive: effectiveMode === 'scrap',
      beamKind: 'scan', // 'scan' | 'grab' | 'chip' | 'inject'
      beamTargetX: 15,
      beamTargetY: 290,
      carryingCapsule: false,
      chipOrder: orderedChipIds,
      chipCursor: 0,
      cargo: [],
      trail: [],
      injectedShot: 0,
      injectStarted: false,
      snippedOnGrab: false,
      capsuleOriginX: capX,
      capsuleOriginY: capY,
    },
    transferFlights: isTitle || runIntro || effectiveMode === 'scrap'
      ? []
      : [
          {
            kind: 'scrape',
            x1: 15,
            y1: 230,
            x2: capX,
            y2: capY,
            t: 0,
            dur: 0.72,
            label: 'con_01',
            color: PALETTE.brassLight,
          },
        ],
    loseReason: null, // 'out' | 'spike' | 'shredder' | 'bug'
    failTimer: 0,
    eatTimer: 0,
    eatStartX: capX,
    eatStartY: capY,
    hintVisible: Boolean(levelDef.autoHint),
    hasCutOnce: false,

    capsule: {
      x: capX,
      y: capY,
      px: capX,
      py: capY,
      r: CAPSULE_RADIUS,
      angle: 0,
      angVel: 0,
      squashX: 1,
      squashY: 1,
      bubbleId: null,
      broken: false,
    },

    target: {
      persona: targetPersona || levelDef.to || 'chatgpt',
      x: levelDef.target.x,
      y: levelDef.target.y,
      r: 44,
      mood: 'idle', // 'idle' | 'eager' | 'open' | 'eating' | 'sad'
      mouthOpen: 0,
      blinkTimer: 2.2,
      blinking: false,
      chewPhase: 0,
      bounceY: 0,
    },

    ropes,
    stubs: [], // fading dangling cut rope pieces
    hooks,
    airs,
    bubbles,
    bumpers,
    hazards,
    bugs,
    chips,

    swipeTrail: [], // [{ x, y, life }]
    particles: [],
    popups: [],
    events: [],
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    dustMotes: Array.from({ length: 14 }, (_, i) => ({
      x: BOX.x + 60 + ((i * 73) % (BOX.w - 120)),
      y: BOX.y + 50 + ((i * 119) % (BOX.h - 100)),
      r: 1.5 + (i % 3) * 0.9,
      phase: i * 0.9,
      speed: 0.4 + (i % 4) * 0.14,
    })),
    nextRopeSeq: ropes.length + 1,
  }
}

export function sampleRopePoint(nodes, t) {
  if (!nodes.length) return { x: 0, y: 0 }
  const clamped = clamp(t, 0, 1)
  const scaled = clamped * (nodes.length - 1)
  const i = Math.min(nodes.length - 2, Math.floor(scaled))
  const f = scaled - i
  return {
    x: nodes[i].x + (nodes[i + 1].x - nodes[i].x) * f,
    y: nodes[i].y + (nodes[i + 1].y - nodes[i].y) * f,
  }
}

export function triggerAir(state, airId) {
  if (state.phase !== 'play') return false
  const air = state.airs.find((a) => a.id === airId)
  if (!air) return false
  air.puffTimer = AIR_PUFF_SEC
  air.squash = 1
  state.puffs += 1
  emit(state, 'puff')

  // Emit crisp wind streak particles in puff direction
  const cos = Math.cos(air.angle)
  const sin = Math.sin(air.angle)
  const muzzleX = air.x + cos * 38
  const muzzleY = air.y + sin * 38
  for (let i = 0; i < 10; i += 1) {
    const spread = (Math.random() - 0.5) * air.halfAngle * 1.4
    const spd = 290 + Math.random() * 210
    const a = air.angle + spread
    state.particles.push({
      x: muzzleX,
      y: muzzleY,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      size: 4 + Math.random() * 3,
      rot: a,
      vrot: 0,
      color: i % 2 === 0 ? PALETTE.paper : PALETTE.brassLight,
      life: 0.36 + Math.random() * 0.2,
      maxLife: 0.56,
      gravity: 0,
      shape: 'streak',
    })
  }
  return true
}

export function popBubble(state, bubbleId) {
  if (state.phase !== 'play') return false
  const bub = state.bubbles.find((b) => b.id === bubbleId && b.state === 'captured')
  if (!bub) return false
  bub.state = 'popped'
  state.capsule.bubbleId = null
  state.capsule.squashX = 1.18
  state.capsule.squashY = 0.84
  emit(state, 'bubblePop')
  spawnParticles(state, bub.x, bub.y, 14, PALETTE.paper, PALETTE.brassLight, 190, 120)
  return true
}

export function cutAtSegment(state, x1, y1, x2, y2) {
  if (state.mode === 'scrap') return []
  if (state.phase !== 'play' && state.phase !== 'title') return []
  const cutIds = []

  for (const rope of state.ropes) {
    if (rope.cut) continue
    let hitInfo = null
    for (let i = 0; i < rope.nodes.length - 1; i += 1) {
      const a = rope.nodes[i]
      const b = rope.nodes[i + 1]
      const hit = segmentIntersect(x1, y1, x2, y2, a.x, a.y, b.x, b.y)
      if (hit) {
        hitInfo = { idx: i, ...hit }
        break
      }
    }
    if (!hitInfo) continue

    rope.cut = true
    cutIds.push(rope.id)
    state.cuts += 1
    state.hasCutOnce = true

    // If this rope came from an auto-hook, mark hook spent so it never re-latches
    for (const h of state.hooks) {
      if (h.ropeId === rope.id) h.state = 'spent'
    }

    // Build curling anchor stub & brief falling capsule tail
    const leftNodes = rope.nodes.slice(0, hitInfo.idx + 1).map((n) => ({ ...n }))
    leftNodes.push({ x: hitInfo.x, y: hitInfo.y, px: hitInfo.x, py: hitInfo.y })
    if (leftNodes.length >= 2) {
      state.stubs.push({
        nodes: leftNodes,
        segLen: rope.segLen,
        pinnedStart: true,
        life: 1.5,
        maxLife: 1.5,
      })
    }

    const rightNodes = [{ x: hitInfo.x, y: hitInfo.y, px: hitInfo.x, py: hitInfo.y }]
    for (let j = hitInfo.idx + 1; j < rope.nodes.length; j += 1) {
      rightNodes.push({ ...rope.nodes[j] })
    }
    if (rightNodes.length >= 2) {
      state.stubs.push({
        nodes: rightNodes,
        segLen: rope.segLen,
        pinnedStart: false,
        life: 0.95,
        maxLife: 0.95,
      })
    }

    // Drop any glitch bug currently climbing this rope!
    for (const bg of state.bugs) {
      if (bg.ropeId === rope.id && bg.state === 'climbing') {
        bg.state = 'falling'
        bg.vx = (Math.random() - 0.5) * 140
        bg.vy = -120
        emit(state, 'ghostBoo')
        spawnPopup(state, bg.x, bg.y - 18, 'BUG DROPPED', PALETTE.oliveSoft, PALETTE.olive, 0.9)
      }
    }

    emit(state, 'snip', { risky: state.bugs.some((b) => b.ropeId === rope.id && b.state === 'falling') })
    spawnParticles(state, hitInfo.x, hitInfo.y, 8, PALETTE.brassLight, PALETTE.twine, 150, 260)

    if (state.phase === 'title') {
      emit(state, 'cutTitle')
    }
  }

  return cutIds
}

// Unified pointer tap handler (prioritizes bubbles first, then air bellows).
export function handleTap(state, x, y) {
  if (state.mode === 'scrap') return null
  if (state.phase !== 'play') return null
  for (const b of state.bubbles) {
    if (b.state === 'captured' && dist(x, y, b.x, b.y) <= b.r + 22) {
      popBubble(state, b.id)
      return { type: 'pop', id: b.id }
    }
  }
  for (const a of state.airs) {
    if (dist(x, y, a.x, a.y) <= 52) {
      triggerAir(state, a.id)
      return { type: 'puff', id: a.id }
    }
  }
  return null
}

// Deterministic action helper used by both live input and Vitest solvability replay tests.
export function applyAction(state, action) {
  if (!action) return
  if (action.type === 'cut') {
    cutAtSegment(state, action.x1, action.y1, action.x2, action.y2)
  } else if (action.type === 'puff') {
    triggerAir(state, action.id)
  } else if (action.type === 'pop') {
    popBubble(state, action.id)
  }
}

export function addSwipePoint(state, x, y) {
  state.swipeTrail.push({ x, y, life: 0.19, maxLife: 0.19 })
  if (state.swipeTrail.length > 24) state.swipeTrail.shift()
}

function triggerFail(state, reason) {
  if (state.phase !== 'play') return
  state.phase = 'failing'
  state.loseReason = reason
  state.failTimer = FAIL_DELAY_SEC
  state.capsule.broken = reason !== 'out'
  state.target.mood = 'sad'
  addShake(state, reason === 'out' ? 5 : 11)

  if (reason === 'spike' || reason === 'shredder') {
    emit(state, reason === 'shredder' ? 'shred' : 'glitch')
    spawnParticles(state, state.capsule.x, state.capsule.y, 20, PALETTE.vermilionBright, PALETTE.brassLight, 260, 420)
    const msg = reason === 'shredder' ? 'context window full' : 'HTTP 429!'
    spawnPopup(state, clamp(state.capsule.x, BOX.x + 90, BOX.x + BOX.w - 90), clamp(state.capsule.y - 24, BOX.y + 40, BOX.y + BOX.h - 40), msg, PALETTE.vermilion, PALETTE.paper, 1.1)
  } else if (reason === 'bug') {
    emit(state, 'hurt')
    spawnParticles(state, state.capsule.x, state.capsule.y, 16, PALETTE.ink, PALETTE.vermilionBright, 220, 380)
    spawnPopup(state, state.capsule.x, state.capsule.y - 26, 'CORRUPTED!', PALETTE.ink, PALETTE.paper, 1.08)
  } else {
    emit(state, 'lose')
  }
}

function updateStubs(state, dt) {
  for (let i = state.stubs.length - 1; i >= 0; i -= 1) {
    const s = state.stubs[i]
    s.life -= dt
    if (s.life <= 0) {
      state.stubs.splice(i, 1)
      continue
    }
    for (let j = 0; j < s.nodes.length; j += 1) {
      if (j === 0 && s.pinnedStart) continue
      const n = s.nodes[j]
      const vx = (n.x - n.px) * 0.98
      const vy = (n.y - n.py) * 0.98
      n.px = n.x
      n.py = n.y
      n.x += vx
      n.y += vy + GRAVITY * 0.65 * dt * dt
    }
    for (let it = 0; it < 6; it += 1) {
      for (let j = 0; j < s.nodes.length - 1; j += 1) {
        const a = s.nodes[j]
        const b = s.nodes[j + 1]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 0.0001
        const diff = (d - s.segLen) / d
        if (j === 0 && s.pinnedStart) {
          b.x -= dx * diff
          b.y -= dy * diff
        } else {
          a.x += dx * diff * 0.5
          a.y += dy * diff * 0.5
          b.x -= dx * diff * 0.5
          b.y -= dy * diff * 0.5
        }
      }
    }
  }
}

function integrateParticlesAndFx(state, dt) {
  state.shake = Math.max(0, state.shake - dt * 36)
  state.shakeX = (Math.random() - 0.5) * 2 * state.shake
  state.shakeY = (Math.random() - 0.5) * 2 * state.shake

  for (let i = state.swipeTrail.length - 1; i >= 0; i -= 1) {
    state.swipeTrail[i].life -= dt
    if (state.swipeTrail[i].life <= 0) state.swipeTrail.splice(i, 1)
  }

  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const pt = state.particles[i]
    pt.vy += (pt.gravity ?? 450) * dt
    pt.x += pt.vx * dt
    pt.y += pt.vy * dt
    pt.rot += pt.vrot * dt
    pt.life -= dt
    if (pt.life <= 0) state.particles.splice(i, 1)
  }

  for (let i = state.popups.length - 1; i >= 0; i -= 1) {
    const pop = state.popups[i]
    pop.y += pop.vy * dt
    pop.vy *= 0.92
    pop.life -= dt
    if (pop.life <= 0) state.popups.splice(i, 1)
  }

  for (let i = state.transferFlights.length - 1; i >= 0; i -= 1) {
    const fl = state.transferFlights[i]
    fl.t += dt
    if (fl.t >= fl.dur) state.transferFlights.splice(i, 1)
  }

  for (const a of state.airs) {
    a.squash = Math.max(0, a.squash - dt * 4.5)
  }
  for (const p of state.bumpers) {
    p.recoil = Math.max(0, p.recoil - dt * 5.2)
  }

  // Blink AI target naturally
  const tg = state.target
  tg.blinkTimer -= dt
  if (tg.blinkTimer <= 0) {
    tg.blinking = !tg.blinking
    tg.blinkTimer = tg.blinking ? 0.11 : 2.1 + Math.random() * 1.9
  }
  tg.bounceY *= 0.86
}

export function getHazardPos(hz, time) {
  if (hz.type !== 'shredder') return { x: hz.x, y: hz.y }
  const period = Math.max(0.8, hz.period || 3.2)
  const s = (Math.sin(((time / period) * Math.PI * 2) + (hz.phase || 0)) + 1) * 0.5
  return {
    x: hz.ax + (hz.bx - hz.ax) * s,
    y: hz.ay + (hz.by - hz.ay) * s,
  }
}

function applyAirForces(state, dt) {
  const cap = state.capsule
  for (const air of state.airs) {
    if (air.puffTimer <= 0) continue
    air.puffTimer = Math.max(0, air.puffTimer - dt)
    const dirX = Math.cos(air.angle)
    const dirY = Math.sin(air.angle)

    const dx = cap.x - air.x
    const dy = cap.y - air.y
    const d = Math.hypot(dx, dy)
    if (d > 8 && d <= air.range) {
      const ang = Math.atan2(dy, dx)
      let diff = ang - air.angle
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      if (Math.abs(diff) <= air.halfAngle) {
        const falloff = 1 - (d / air.range) * 0.55
        const dv = air.force * falloff * dt * dt
        cap.x += dirX * dv
        cap.y += dirY * dv
      }
    }

    // Gently rustle active rope interior nodes for tactile air feel
    for (const rope of state.ropes) {
      if (rope.cut) continue
      for (let i = 1; i < rope.nodes.length - 1; i += 1) {
        const n = rope.nodes[i]
        const nd = dist(air.x, air.y, n.x, n.y)
        if (nd < air.range) {
          n.x += dirX * 140 * dt * dt
          n.y += dirY * 140 * dt * dt
        }
      }
    }
  }
}

function stepPhysicsSubstep(state, dt) {
  const cap = state.capsule
  const bubbled = cap.bubbleId !== null
  const drag = bubbled ? BUBBLE_DRAG : AIR_DRAG
  const grav = bubbled ? BUBBLE_BUOYANCY : GRAVITY

  // Gentle sway on title screen so the hanging capsule feels alive immediately
  let extraAx = 0
  if (state.phase === 'title') {
    extraAx = Math.sin(state.time * 1.65) * 190
  }

  // Integrate capsule (Verlet)
  let vx = (cap.x - cap.px) * drag
  let vy = (cap.y - cap.py) * drag
  const maxStep = MAX_CAPSULE_SPEED * dt
  const spd = Math.hypot(vx, vy)
  if (spd > maxStep) {
    const s = maxStep / spd
    vx *= s
    vy *= s
  }
  cap.px = cap.x
  cap.py = cap.y
  cap.x += vx + extraAx * dt * dt
  cap.y += vy + grav * dt * dt

  // Slight horizontal float drift while bubbled
  if (bubbled) {
    cap.x += Math.sin(state.time * 2.8) * 18 * dt * dt
  }

  // Apply active air cushion puffs
  applyAirForces(state, dt)

  // Integrate interior nodes of active ropes
  for (const rope of state.ropes) {
    if (rope.cut) continue
    for (let i = 1; i < rope.nodes.length - 1; i += 1) {
      const n = rope.nodes[i]
      const nvx = (n.x - n.px) * ROPE_NODE_DAMP
      const nvy = (n.y - n.py) * ROPE_NODE_DAMP
      n.px = n.x
      n.py = n.y
      n.x += nvx
      n.y += nvy + GRAVITY * 0.42 * dt * dt
    }
  }

  // Multi-iteration PBD distance constraints (capsule is ~2.8x heavier than rope nodes)
  const capW = 0.28
  const nodeW = 0.72
  for (let it = 0; it < SOLVER_ITERS; it += 1) {
    for (const rope of state.ropes) {
      if (rope.cut) continue
      const nodes = rope.nodes
      const last = nodes.length - 1
      nodes[0].x = rope.ax
      nodes[0].y = rope.ay
      nodes[last].x = cap.x
      nodes[last].y = cap.y

      for (let i = 0; i < last; i += 1) {
        const a = nodes[i]
        const b = nodes[i + 1]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 0.0001
        // Slack segments keep soft spacing; last segment acts unilaterally so slack ropes don't push the capsule
        if (i === last - 1 && d <= rope.segLen) continue
        const diff = (d - rope.segLen) / d
        if (i === 0) {
          b.x -= dx * diff
          b.y -= dy * diff
        } else if (i === last - 1) {
          a.x += dx * diff * nodeW
          a.y += dy * diff * nodeW
          b.x -= dx * diff * capW
          b.y -= dy * diff * capW
        } else {
          a.x += dx * diff * 0.5
          a.y += dy * diff * 0.5
          b.x -= dx * diff * 0.5
          b.y -= dy * diff * 0.5
        }
      }

      cap.x = nodes[last].x
      cap.y = nodes[last].y
    }
  }

  // Final unilateral hard max-length check for crisp swinging under heavy blasts
  for (const rope of state.ropes) {
    if (rope.cut) continue
    const dx = cap.x - rope.ax
    const dy = cap.y - rope.ay
    const d = Math.hypot(dx, dy) || 0.0001
    const maxLen = rope.length * 1.015
    if (d > maxLen) {
      const pull = (d - maxLen) / d
      cap.x -= dx * pull
      cap.y -= dy * pull
    }
    const last = rope.nodes.length - 1
    rope.nodes[0].x = rope.ax
    rope.nodes[0].y = rope.ay
    rope.nodes[last].x = cap.x
    rope.nodes[last].y = cap.y
    rope.stress = clamp((d - rope.length * 0.92) / Math.max(10, rope.length * 0.1), 0, 1)
  }

  // Gentle cardboard-box lid clamp while floating in a bubble (keeps play friendly!)
  if (bubbled) {
    const minY = BOX.y + cap.r + 28
    if (cap.y < minY) {
      cap.y = minY
      if (cap.py < minY) cap.py = minY
    }
    // Soft side cushions when bubbled so players can steer easily
    const minX = BOX.x + cap.r + 18
    const maxX = BOX.x + BOX.w - cap.r - 18
    if (cap.x < minX) {
      cap.x = minX
      cap.px = cap.x + Math.abs(cap.x - cap.px) * 0.4
    } else if (cap.x > maxX) {
      cap.x = maxX
      cap.px = cap.x - Math.abs(cap.x - cap.px) * 0.4
    }
  }

  // Bounce Pads (Cache Springs)
  for (const pad of state.bumpers) {
    const cp = closestPointOnSegment(cap.x, cap.y, pad.ax, pad.ay, pad.bx, pad.by)
    const minDist = cap.r + 9
    if (cp.d < minDist) {
      const nx = cp.d > 0.001 ? (cap.x - cp.x) / cp.d : 0
      const ny = cp.d > 0.001 ? (cap.y - cp.y) / cp.d : -1
      const curVx = cap.x - cap.px
      const curVy = cap.y - cap.py
      const vn = curVx * nx + curVy * ny
      // Push capsule out cleanly
      cap.x = cp.x + nx * minDist
      cap.y = cp.y + ny * minDist
      if (vn < 0) {
        const rest = pad.restitution ?? BUMPER_RESTITUTION
        const newVx = curVx - (1 + rest) * vn * nx
        const newVy = curVy - (1 + rest) * vn * ny
        const mag = Math.hypot(newVx, newVy)
        const clampMag = Math.min(maxStep, Math.max(mag, 260 * dt))
        const scale = mag > 0.0001 ? clampMag / mag : 1
        cap.px = cap.x - newVx * scale
        cap.py = cap.y - newVy * scale
        pad.recoil = 1
        pad.normalX = nx
        pad.normalY = ny
        cap.squashX = 1.24
        cap.squashY = 0.78
        if (state.phase === 'play') {
          emit(state, 'bounce')
          spawnParticles(state, cp.x, cp.y, 10, PALETTE.brassLight, PALETTE.paper, 180, 320)
        }
      }
    }
  }

  // Visual tilt & squash relaxation
  const curVx = (cap.x - cap.px) / dt
  cap.angle += (clamp(curVx * 0.0011, -0.55, 0.55) - cap.angle) * Math.min(1, dt * 10)
  cap.squashX += (1 - cap.squashX) * Math.min(1, dt * 12)
  cap.squashY += (1 - cap.squashY) * Math.min(1, dt * 12)
}

export function setScrapperSpeed(state, mult) {
  if (!state?.scrapper) return
  state.scrapper.speedMult = mult >= 2 ? 2 : 1
}

function collectChipForScrapper(state, chip) {
  if (!chip || chip.collected) return
  chip.collected = true
  state.chipsCollected += 1
  state.collectedMeta.push({ tag: chip.tag, label: chip.label, detail: chip.detail, fill: chip.fill })
  state.scrapper.cargo.push({ tag: chip.tag, label: chip.label, fill: chip.fill })
  state.transferFlights.push({
    kind: 'chip',
    x1: chip.x,
    y1: chip.y,
    x2: 1265,
    y2: 410 + state.chipsCollected * 24,
    t: 0,
    dur: 0.56,
    label: chip.label,
    color: chip.fill,
  })
  emit(state, 'pickup', { count: state.chipsCollected })
  spawnParticles(state, chip.x, chip.y, 12, chip.fill, PALETTE.paper, 180, 140)
  spawnPopup(state, chip.x, chip.y - 24, `SCRAPED +${chip.label}`, PALETTE.brassLight, PALETTE.ink, 0.94)
}

function snipAllRopesForScrapper(state) {
  for (const rope of state.ropes) {
    if (rope.cut) continue
    rope.cut = true
    const midIdx = Math.max(1, Math.min(rope.nodes.length - 1, Math.floor(rope.nodes.length * 0.5)))
    const cutPt = rope.nodes[midIdx] || { x: rope.ax, y: rope.ay + 40 }
    const leftNodes = rope.nodes.slice(0, midIdx + 1).map((n) => ({ ...n }))
    if (leftNodes.length >= 2) {
      state.stubs.push({
        nodes: leftNodes,
        segLen: rope.segLen,
        pinnedStart: true,
        life: 1.35,
        maxLife: 1.35,
      })
    }
    spawnParticles(state, cutPt.x, cutPt.y, 7, PALETTE.brassLight, PALETTE.paper, 140, 220)
  }
  for (const h of state.hooks) {
    if (h.state !== 'spent') h.state = 'spent'
  }
  for (const bg of state.bugs) {
    if (bg.state === 'climbing') {
      bg.state = 'falling'
      bg.vx = (Math.random() - 0.5) * 160
      bg.vy = -140
      emit(state, 'ghostBoo')
      spawnPopup(state, bg.x, bg.y - 18, 'BUG CLEARED', PALETTE.oliveSoft, PALETTE.olive, 0.88)
    }
  }
}

export function skipScrapper(state) {
  if (!state || state.mode !== 'scrap' || state.phase === 'win') return
  const sc = state.scrapper
  const cap = state.capsule
  const tg = state.target
  state.capsulePlotVisible = true
  state.capsulePlotScale = 1
  state.ropeReveal = 1
  state.introPlots = []
  for (const ch of state.chips) {
    ch.plotVisible = true
    ch.plotScale = 1
  }
  if (!sc.snippedOnGrab) {
    snipAllRopesForScrapper(state)
    sc.snippedOnGrab = true
  }
  for (const chip of state.chips) {
    if (!chip.collected) collectChipForScrapper(state, chip)
    chip.flyTimer = 1
  }
  state.scrapeProgress = 1
  state.injectProgress = 1
  state.pipelineStage = 'done'
  sc.stage = 'done'
  sc.beamActive = false
  sc.carryingCapsule = false
  sc.x = tg.x
  sc.y = tg.y - 118
  cap.x = tg.x
  cap.y = tg.y - 8
  cap.px = cap.x
  cap.py = cap.y
  tg.mood = 'eating'
  tg.mouthOpen = 0
  tg.bounceY = -10
  state.phase = 'win'
  emit(state, 'victory')
  spawnParticles(state, tg.x, tg.y - 18, 26, PALETTE.brassLight, PALETTE.oliveBright, 260, 320)
}

function easeInOutCubic(t) {
  const c = clamp(t, 0, 1)
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2
}

// Compute a gentle arc offset so the Scrapper glides cleanly over central 429 spikes!
function safeArcLift(state, x1, y1, x2, y2, p) {
  let lift = Math.sin(p * Math.PI) * -58
  for (const hz of state.hazards) {
    if (hz.type === 'spike') {
      const minX = Math.min(x1, x2) - 40
      const maxX = Math.max(x1, x2) + 40
      if (hz.x >= minX && hz.x <= maxX) {
        const peakY = hz.y - hz.h / 2 - 72
        const midY = (y1 + y2) * 0.5
        if (midY > peakY) {
          lift = Math.min(lift, Math.sin(p * Math.PI) * (peakY - midY - 36))
        }
      }
    }
  }
  return lift
}

function stepScrapperMode(state, rawDt) {
  const sc = state.scrapper
  const cap = state.capsule
  const tg = state.target
  const dt = rawDt * (sc.speedMult || 1)

  if (state.phase === 'win') {
    tg.chewPhase += rawDt * 4
    sc.stage = 'done'
    sc.beamActive = false
    sc.hoverPhase += rawDt * 3.4
    sc.y += Math.sin(sc.hoverPhase) * 0.25
    state.injectProgress = Math.min(1, state.injectProgress + rawDt * 2.4)
    state.pipelineStage = 'done'
    return state
  }

  state.runTime += dt
  sc.hoverPhase += dt * 4.5
  sc.stageTimer += dt

  // Record glowing brass flight trail
  if (sc.trail.length === 0 || dist(sc.x, sc.y, sc.trail[sc.trail.length - 1].x, sc.trail[sc.trail.length - 1].y) > 9) {
    sc.trail.push({ x: sc.x, y: sc.y, life: 0.45, maxLife: 0.45 })
    if (sc.trail.length > 26) sc.trail.shift()
  }
  for (let i = sc.trail.length - 1; i >= 0; i -= 1) {
    sc.trail[i].life -= dt
    if (sc.trail[i].life <= 0) sc.trail.splice(i, 1)
  }

  // Keep chip bobbing & fade collected ones
  for (const c of state.chips) {
    c.bobPhase += dt * 3.1
    if (c.collected) c.flyTimer = Math.min(1, c.flyTimer + dt * 3.4)
  }

  // Keep bubbles bobbing peacefully behind the Scrapper
  for (const b of state.bubbles) {
    b.bobPhase += dt * 2.0
    if (b.state === 'idle') {
      b.x = b.baseX + Math.sin(b.bobPhase * 0.7) * 5
      b.y = b.baseY + Math.cos(b.bobPhase) * 6
    }
  }

  // ── Stage 1: SCAN the Source AI Chat transcript (0.0 → 0.85s) ────────────
  if (sc.stage === 'scan') {
    const dur = 0.85
    const p = clamp(sc.stageTimer / dur, 0, 1)
    state.scrapeProgress = p
    state.pipelineStage = 'scrape'
    sc.x = 15
    sc.y = 250 + p * 165
    sc.angle = 0.08 * Math.sin(p * Math.PI * 3)
    sc.beamActive = true
    sc.beamKind = 'scan'
    sc.beamTargetX = 15
    sc.beamTargetY = sc.y + 42
    if (p >= 1) {
      sc.stage = 'grab'
      sc.stageTimer = 0
      sc.startX = sc.x
      sc.startY = sc.y
      sc.beamKind = 'grab'
      emit(state, 'scan')
      spawnPopup(state, 168, 250, 'SCRAPED con_01', PALETTE.brassLight, PALETTE.ink, 0.92)
    }
    return state
  }

  // ── Stage 2: FLY to capsule, snip ropes, scoop up con_01 (0.78s) ──────────
  if (sc.stage === 'grab') {
    const dur = 0.78
    const p = clamp(sc.stageTimer / dur, 0, 1)
    const e = easeInOutCubic(p)
    const targetX = sc.capsuleOriginX
    const targetY = sc.capsuleOriginY - 68
    const arc = Math.sin(p * Math.PI) * -42
    sc.x = sc.startX + (targetX - sc.startX) * e
    sc.y = sc.startY + (targetY - sc.startY) * e + arc
    sc.angle = clamp((targetX - sc.startX) * 0.0005, -0.22, 0.22) * Math.sin(p * Math.PI)
    sc.beamActive = p > 0.35
    sc.beamKind = 'grab'
    sc.beamTargetX = cap.x
    sc.beamTargetY = cap.y

    if (p >= 0.72 && !sc.snippedOnGrab) {
      sc.snippedOnGrab = true
      snipAllRopesForScrapper(state)
      emit(state, 'snip', { risky: false })
      spawnParticles(state, cap.x, cap.y, 12, PALETTE.brassLight, PALETTE.paper, 170, 200)
    }

    if (p >= 0.75) {
      sc.carryingCapsule = true
      const pull = clamp((p - 0.75) / 0.25, 0, 1)
      cap.x = cap.x + (sc.x - cap.x) * (0.28 + pull * 0.5)
      cap.y = cap.y + (sc.y + 42 - cap.y) * (0.28 + pull * 0.5)
      cap.px = cap.x
      cap.py = cap.y
    }

    if (p >= 1) {
      sc.carryingCapsule = true
      state.pipelineStage = 'carry'
      sc.stage = sc.chipOrder.length > 0 ? 'collect' : 'inject'
      sc.stageTimer = 0
      sc.startX = sc.x
      sc.startY = sc.y
      sc.chipCursor = 0
      emit(state, 'latch')
    }
    return state
  }

  // ── Stage 3: AUTO-COLLECT every context chip (0.58s each) ────────────────
  if (sc.stage === 'collect') {
    const chipId = sc.chipOrder[sc.chipCursor]
    const chip = state.chips.find((c) => c.id === chipId)
    if (!chip) {
      sc.stage = 'inject'
      sc.stageTimer = 0
      sc.startX = sc.x
      sc.startY = sc.y
      return state
    }

    const dur = 0.58
    const p = clamp(sc.stageTimer / dur, 0, 1)
    const e = easeInOutCubic(p)
    const tx = chip.x
    const ty = clamp(chip.y - 72, BOX.y + 56, BOX.y + BOX.h - 140)
    const lift = safeArcLift(state, sc.startX, sc.startY, tx, ty, p)
    const prevX = sc.x
    sc.x = sc.startX + (tx - sc.startX) * e
    sc.y = sc.startY + (ty - sc.startY) * e + lift
    sc.angle = clamp((sc.x - prevX) * 0.032, -0.26, 0.26)
    sc.beamActive = p > 0.32
    sc.beamKind = 'chip'
    sc.beamTargetX = chip.x
    sc.beamTargetY = chip.y

    if (sc.carryingCapsule) {
      cap.x = sc.x
      cap.y = sc.y + 42
      cap.px = cap.x
      cap.py = cap.y
      cap.angle = sc.angle * 0.6
    }

    // Gently magnetically pull the chip up into the collector pod!
    if (p > 0.45 && p < 0.88 && !chip.collected) {
      chip.x += (sc.x - chip.x) * 0.14
      chip.y += (sc.y + 24 - chip.y) * 0.14
    }

    if (p >= 0.86 && !chip.collected) {
      collectChipForScrapper(state, chip)
    }

    if (p >= 1) {
      sc.chipCursor += 1
      sc.stageTimer = 0
      sc.startX = sc.x
      sc.startY = sc.y
      if (sc.chipCursor >= sc.chipOrder.length) {
        sc.stage = 'inject'
        state.pipelineStage = 'inject'
      }
    }
    return state
  }

  // ── Stage 4: INJECT / FEED con_01.md into Target AI (1.28s) ──────────────
  if (sc.stage === 'inject') {
    const dur = 1.28
    const p = clamp(sc.stageTimer / dur, 0, 1)
    state.pipelineStage = 'inject'
    const hoverX = tg.x
    const hoverY = Math.max(BOX.y + 92, tg.y - 122)

    if (p < 0.5) {
      // Swoop smoothly over to hover above the target AI
      const f = easeInOutCubic(p / 0.5)
      const lift = safeArcLift(state, sc.startX, sc.startY, hoverX, hoverY, p / 0.5)
      const prevX = sc.x
      sc.x = sc.startX + (hoverX - sc.startX) * f
      sc.y = sc.startY + (hoverY - sc.startY) * f + lift
      sc.angle = clamp((sc.x - prevX) * 0.03, -0.24, 0.24)
      sc.beamActive = false
      cap.x = sc.x
      cap.y = sc.y + 42
      cap.px = cap.x
      cap.py = cap.y
      tg.mood = p > 0.2 ? 'open' : 'eager'
      tg.mouthOpen = clamp((p - 0.15) * 2.4, 0, 0.85)
    } else {
      // Lock on & feed/inject con_01.md directly into the target AI's mouth!
      const inj = clamp((p - 0.5) / 0.42, 0, 1)
      sc.x = hoverX + Math.sin(sc.hoverPhase * 1.4) * 3
      sc.y = hoverY + Math.sin(inj * Math.PI) * -10
      sc.angle = 0
      sc.beamActive = true
      sc.beamKind = 'inject'
      sc.beamTargetX = tg.x
      sc.beamTargetY = tg.y - 8
      sc.injectedShot = inj
      state.injectProgress = clamp(inj * 0.92, 0, 0.95)
      tg.mood = 'open'
      tg.mouthOpen = inj < 0.85 ? 1 : Math.max(0, 1 - (inj - 0.85) / 0.15)

      if (!sc.injectStarted) {
        sc.injectStarted = true
        emit(state, 'chomp')
        spawnPopup(state, tg.x, tg.y - 82, 'INJECTING con_01.md', PALETTE.oliveSoft, PALETTE.olive, 0.96)
        state.transferFlights.push({
          kind: 'inject',
          x1: tg.x,
          y1: tg.y - 12,
          x2: 1265,
          y2: 280,
          t: 0,
          dur: 0.52,
          label: 'con_01.md',
          color: PALETTE.oliveBright,
        })
      }

      const easeCap = inj * inj * (3 - 2 * inj)
      cap.x = sc.x
      cap.y = sc.y + 42 + (tg.y - 6 - (sc.y + 42)) * easeCap
      cap.squashX = 1 - easeCap * 0.5
      cap.squashY = 1 - easeCap * 0.5
      if (inj >= 0.85) {
        sc.carryingCapsule = false
      }
    }

    if (p >= 1) {
      sc.carryingCapsule = false
      sc.beamActive = false
      sc.stage = 'done'
      state.phase = 'win'
      state.injectProgress = 1
      state.pipelineStage = 'done'
      tg.mood = 'eating'
      tg.mouthOpen = 0
      tg.bounceY = -12
      emit(state, 'victory')
      spawnParticles(state, tg.x, tg.y - 16, 26, PALETTE.brassLight, PALETTE.oliveBright, 280, 340)
    }
    return state
  }

  return state
}

function stepIntroSequence(state, dt) {
  const sc = state.scrapper
  for (const b of state.bubbles) {
    b.bobPhase += dt * 2.0
    if (b.state === 'idle') {
      b.x = b.baseX + Math.sin(b.bobPhase * 0.7) * 5
      b.y = b.baseY + Math.cos(b.bobPhase) * 6
    }
  }
  if (sc?.active) {
    sc.hoverPhase += dt * 4.5
  }

  // Phase 1: Scrape the Source Chat panel with the sweeping amber beam!
  if (state.phase === 'intro_scrape') {
    const dur = 0.74
    if (!state.introStartedSound) {
      state.introStartedSound = true
      emit(state, 'scan')
    }
    state.introTimer += dt
    const p = clamp(state.introTimer / dur, 0, 1)
    state.scrapeProgress = p
    state.pipelineStage = 'scrape'
    if (sc?.active) {
      sc.x = 15
      sc.y = 250 + p * 165
      sc.beamActive = true
      sc.beamKind = 'scan'
      sc.beamTargetX = 15
      sc.beamTargetY = sc.y + 42
    }
    if (p >= 1) {
      state.phase = 'intro_plot'
      state.introTimer = 0
      state.scrapeProgress = 1
      spawnPopup(state, 108, 250, 'SCRAPED! PLOTTING…', PALETTE.brassLight, PALETTE.ink, 0.9)
      if (sc?.active) {
        sc.beamActive = false
        sc.startX = sc.x
        sc.startY = sc.y
      }
    }
    return state
  }

  // Phase 2: Fly scraped ball & chips out of Source Chat and plot them onto the board!
  if (state.phase === 'intro_plot') {
    state.introTimer += dt
    state.pipelineStage = 'scrape'
    let allDone = true

    for (let i = 0; i < state.introPlots.length; i += 1) {
      const pl = state.introPlots[i]
      const elapsed = state.introTimer - pl.delay
      if (elapsed < pl.dur) allDone = false
      if (elapsed >= pl.dur && !pl.landed) {
        pl.landed = true
        if (pl.kind === 'capsule') {
          state.capsulePlotVisible = true
          state.capsulePlotScale = 1.24
          emit(state, 'latch')
          spawnParticles(state, pl.toX, pl.toY, 12, PALETTE.brassLight, PALETTE.paper, 150, 200)
        } else {
          const ch = state.chips.find((c) => c.id === pl.chipId)
          if (ch) {
            ch.plotVisible = true
            ch.plotScale = 1.32
            emit(state, 'pickup', { count: 1 + i })
            spawnParticles(state, pl.toX, pl.toY, 10, pl.color, PALETTE.paper, 140, 180)
          }
        }
      }
    }

    if (state.capsulePlotVisible) {
      state.capsulePlotScale += (1 - state.capsulePlotScale) * Math.min(1, dt * 13)
      state.ropeReveal = Math.min(1, state.ropeReveal + dt * 3.8)
    }
    for (const ch of state.chips) {
      if (ch.plotVisible) {
        ch.plotScale += (1 - ch.plotScale) * Math.min(1, dt * 14)
        ch.bobPhase += dt * 3.1
      }
    }

    if (allDone && state.introTimer >= 0.86) {
      state.phase = 'play'
      state.capsulePlotVisible = true
      state.capsulePlotScale = 1
      state.ropeReveal = 1
      for (const ch of state.chips) {
        ch.plotVisible = true
        ch.plotScale = 1
      }
      state.pipelineStage = 'carry'
      state.introPlots = []
      if (sc?.active) {
        sc.stage = 'grab'
        sc.stageTimer = 0
        sc.startX = sc.x
        sc.startY = sc.y
      }
    }
    return state
  }

  return state
}

export function stepPuzzle(state, dt = FIXED_DT) {
  state.events = []
  state.time += dt

  integrateParticlesAndFx(state, dt)
  updateStubs(state, dt)

  // Falling glitch bugs tumble off-screen happily
  for (const bg of state.bugs) {
    bg.legPhase += dt * 12
    if (bg.state === 'falling') {
      bg.vy += GRAVITY * 0.85 * dt
      bg.x += bg.vx * dt
      bg.y += bg.vy * dt
      bg.rot += dt * 7
    }
  }

  // First scrape Source Chat, then plot ball & chips onto the game board!
  if (state.phase === 'intro_scrape' || state.phase === 'intro_plot') {
    return stepIntroSequence(state, dt)
  }

  // Delegate to automated Scrapper choreography when in Part 2 (Scrap-Based Transfer)!
  if (state.mode === 'scrap') {
    return stepScrapperMode(state, dt)
  }

  if (state.phase === 'win' || state.phase === 'lose') {
    if (state.phase === 'win') {
      state.target.chewPhase += dt * 4
      state.injectProgress = Math.min(1, state.injectProgress + dt * 2.4)
      state.pipelineStage = 'done'
    }
    return state
  }

  if (state.phase === 'failing') {
    state.failTimer -= dt
    if (state.failTimer <= 0) {
      state.phase = 'lose'
    }
    return state
  }

  if (state.phase === 'eating') {
    state.eatTimer += dt
    state.pipelineStage = 'inject'
    state.injectProgress = Math.min(0.82, state.eatTimer / 0.44)
    const t = clamp(state.eatTimer / 0.24, 0, 1)
    const ease = t * t * (3 - 2 * t)
    state.capsule.x = state.eatStartX + (state.target.x - state.eatStartX) * ease
    state.capsule.y = state.eatStartY + (state.target.y - 6 - state.eatStartY) * ease
    state.capsule.squashX = 1 - ease * 0.55
    state.capsule.squashY = 1 - ease * 0.55
    state.target.mouthOpen = Math.max(0, 1 - t * 0.9)
    state.target.chewPhase += dt * 18
    if (state.eatTimer >= 0.44) {
      state.phase = 'win'
      state.injectProgress = 1
      state.pipelineStage = 'done'
      state.target.mood = 'eating'
      state.target.bounceY = -10
      emit(state, 'victory')
      spawnParticles(state, state.target.x, state.target.y - 16, 26, PALETTE.brassLight, PALETTE.oliveBright, 280, 340)
    }
    return state
  }

  if (state.phase === 'play') {
    state.runTime += dt
    if (state.scrapeProgress < 1) {
      state.scrapeProgress = Math.min(1, state.scrapeProgress + dt * 1.15)
      if (state.scrapeProgress >= 1) {
        state.pipelineStage = 'carry'
      }
    }
  }

  const subDt = dt / SUBSTEPS
  for (let s = 0; s < SUBSTEPS; s += 1) {
    stepPhysicsSubstep(state, subDt)
  }

  const cap = state.capsule

  // Update idle / captured bubbles
  for (const b of state.bubbles) {
    b.bobPhase += dt * 2.2
    if (b.state === 'idle') {
      b.x = b.baseX + Math.sin(b.bobPhase * 0.7) * 5
      b.y = b.baseY + Math.cos(b.bobPhase) * 6
      if (state.phase === 'play' && cap.bubbleId === null) {
        if (dist(cap.x, cap.y, b.x, b.y) <= b.r * 0.85 + cap.r * 0.55) {
          b.state = 'captured'
          cap.bubbleId = b.id
          emit(state, 'bubbleCatch')
          spawnParticles(state, b.x, b.y, 10, PALETTE.paper, PALETTE.brassLight, 110, -40)
        }
      }
    } else if (b.state === 'captured') {
      b.x = cap.x
      b.y = cap.y
    }
  }

  if (state.phase === 'title') {
    const td = dist(cap.x, cap.y, state.target.x, state.target.y)
    state.target.mood = td < TARGET_DETECT_RADIUS ? 'open' : 'eager'
    state.target.mouthOpen += ((td < TARGET_DETECT_RADIUS ? 0.55 : 0.25) - state.target.mouthOpen) * Math.min(1, dt * 8)
    return state
  }

  // Check Auto-Attach Hooks
  for (const h of state.hooks) {
    if (h.state !== 'idle') continue
    const d = dist(cap.x, cap.y, h.x, h.y)
    if (d <= h.ringRadius) {
      const length = clamp(d, 56, h.maxLen)
      const { nodes, segLen } = makeRopeNodes(h.x, h.y, cap.x, cap.y, length)
      const ropeId = `auto-${state.nextRopeSeq++}`
      state.ropes.push({
        id: ropeId,
        ax: h.x,
        ay: h.y,
        length,
        segLen,
        nodes,
        cut: false,
        stress: 0,
        isAuto: true,
      })
      h.state = 'attached'
      h.ropeId = ropeId
      emit(state, 'latch')
      spawnParticles(state, h.x, h.y, 8, PALETTE.brassLight, PALETTE.paper, 140, 200)
    }
  }

  // Check Glitch Bugs climbing active ropes
  for (const bg of state.bugs) {
    if (bg.state !== 'climbing') continue
    const rp = state.ropes.find((r) => r.id === bg.ropeId && !r.cut)
    if (!rp) {
      bg.state = 'falling'
      bg.vy = -80
      continue
    }
    bg.progress += (bg.speed / Math.max(60, rp.length)) * dt
    const pt = sampleRopePoint(rp.nodes, bg.progress)
    bg.x = pt.x
    bg.y = pt.y
    if (bg.progress >= 0.93 || dist(bg.x, bg.y, cap.x, cap.y) < cap.r + 12) {
      bg.state = 'ate'
      triggerFail(state, 'bug')
      return state
    }
  }

  // Check Context Chips (3 stars per level)
  for (const c of state.chips) {
    c.bobPhase += dt * 3.1
    if (c.collected) {
      c.flyTimer = Math.min(1, c.flyTimer + dt * 3.2)
      continue
    }
    if (dist(cap.x, cap.y, c.x, c.y) <= CHIP_COLLECT_DIST) {
      c.collected = true
      state.chipsCollected += 1
      state.collectedMeta.push({ tag: c.tag, label: c.label, detail: c.detail, fill: c.fill })
      state.transferFlights.push({
        kind: 'chip',
        x1: c.x,
        y1: c.y,
        x2: 1208,
        y2: 280 + state.chipsCollected * 28,
        t: 0,
        dur: 0.58,
        label: c.label,
        color: c.fill,
      })
      emit(state, 'pickup', { count: state.chipsCollected })
      spawnParticles(state, c.x, c.y, 14, c.fill, PALETTE.paper, 200, 180)
      spawnPopup(state, c.x, c.y - 22, `+${c.label}`, PALETTE.brassLight, PALETTE.ink, 1.0)
    }
  }

  // Check Target AI Receiver mouth / catch!
  const tg = state.target
  const td = dist(cap.x, cap.y, tg.x, tg.y - 8)
  if (td <= TARGET_CATCH_RADIUS) {
    // Release any bubble & active ropes happily on catch
    if (cap.bubbleId !== null) {
      const bub = state.bubbles.find((b) => b.id === cap.bubbleId)
      if (bub) bub.state = 'popped'
      cap.bubbleId = null
    }
    for (const rp of state.ropes) rp.cut = true
    state.phase = 'eating'
    state.scrapeProgress = 1
    state.pipelineStage = 'inject'
    state.eatTimer = 0
    state.eatStartX = cap.x
    state.eatStartY = cap.y
    state.transferFlights.push({
      kind: 'inject',
      x1: tg.x,
      y1: tg.y - 12,
      x2: 1208,
      y2: 245,
      t: 0,
      dur: 0.52,
      label: 'con_01.md',
      color: PALETTE.oliveBright,
    })
    tg.mood = 'open'
    tg.bounceY = -8
    emit(state, 'chomp')
    spawnPopup(state, tg.x, tg.y - 82, 'INJECTING con_01.md', PALETTE.oliveSoft, PALETTE.olive, 0.96)
    spawnParticles(state, tg.x, tg.y - 16, 12, PALETTE.oliveBright, PALETTE.brassLight, 170, 260)
    return state
  }

  const desiredOpen = td <= TARGET_DETECT_RADIUS ? clamp(1 - (td - TARGET_CATCH_RADIUS) / (TARGET_DETECT_RADIUS - TARGET_CATCH_RADIUS), 0.35, 1) : 0
  tg.mood = td <= TARGET_DETECT_RADIUS ? 'open' : 'idle'
  tg.mouthOpen += (desiredOpen - tg.mouthOpen) * Math.min(1, dt * 11)

  // Check 429 Spikes & Moving context window full Shredders
  const hitR = cap.r * HAZARD_HIT_SCALE
  for (const hz of state.hazards) {
    if (hz.type === 'shredder') {
      const pos = getHazardPos(hz, state.time)
      if (dist(cap.x, cap.y, pos.x, pos.y) <= hitR + hz.r * 0.85) {
        triggerFail(state, 'shredder')
        return state
      }
    } else {
      if (circleHitsOBB(cap.x, cap.y, hitR, hz.x, hz.y, hz.w, hz.h, hz.angle)) {
        triggerFail(state, 'spike')
        return state
      }
    }
  }

  // Out of cardboard box bounds!
  if (cap.y > BOX.y + BOX.h + 76 || cap.x < BOX.x - 80 || cap.x > BOX.x + BOX.w + 80) {
    triggerFail(state, 'out')
  }

  return state
}
