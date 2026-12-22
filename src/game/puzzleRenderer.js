import { AI_LOGO_PATHS, AI_PERSONAS, BOX, PALETTE, WORLD_H, WORLD_W } from './puzzleConstants.js'
import { getHazardPos } from './puzzleEngine.js'

const INK = PALETTE.ink

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function inkedRect(ctx, x, y, w, h, r, fill, lw = 2.6, stroke = INK) {
  roundRect(ctx, x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  if (lw > 0) {
    ctx.lineWidth = lw
    ctx.strokeStyle = stroke
    ctx.stroke()
  }
}

function drawDeskAndBox(ctx, state) {
  // Sunlit drafting desk outer margin (extends generously in all directions for ultra-wide & tall phones)
  const deskMinX = -420
  const deskMaxX = WORLD_W + 420
  const deskMinY = -720
  const deskMaxY = WORLD_H + 720
  const deskGrad = ctx.createRadialGradient(WORLD_W * 0.25, 0, 60, WORLD_W * 0.5, WORLD_H * 0.5, 1320)
  deskGrad.addColorStop(0, '#FFF8E8')
  deskGrad.addColorStop(0.55, PALETTE.desk)
  deskGrad.addColorStop(1, PALETTE.deskDeep)
  ctx.fillStyle = deskGrad
  ctx.fillRect(deskMinX, deskMinY, deskMaxX - deskMinX, deskMaxY - deskMinY)

  // Subtle architectural grid on the outer desk
  ctx.save()
  ctx.strokeStyle = PALETTE.deskGrid
  ctx.lineWidth = 1
  for (let gx = -416; gx <= deskMaxX; gx += 32) {
    ctx.beginPath(); ctx.moveTo(gx, deskMinY); ctx.lineTo(gx, deskMaxY); ctx.stroke()
  }
  for (let gy = -704; gy <= deskMaxY; gy += 32) {
    ctx.beginPath(); ctx.moveTo(deskMinX, gy); ctx.lineTo(deskMaxX, gy); ctx.stroke()
  }
  ctx.restore()

  // Corrugated box outer drop shadow
  ctx.fillStyle = 'rgba(35, 28, 22, 0.22)'
  roundRect(ctx, BOX.x + 8, BOX.y + 12, BOX.w, BOX.h, BOX.r + 4)
  ctx.fill()

  // Corrugated cardboard outer lip / thickness
  inkedRect(ctx, BOX.x - 10, BOX.y - 10, BOX.w + 20, BOX.h + 24, BOX.r + 6, PALETTE.boxCorrugated, 3.8, INK)
  // Corrugation edge flutes along bottom rim
  ctx.save()
  ctx.strokeStyle = PALETTE.boxCorrugatedDark
  ctx.lineWidth = 2
  for (let fx = BOX.x + 12; fx < BOX.x + BOX.w - 12; fx += 14) {
    ctx.beginPath()
    ctx.moveTo(fx, BOX.y + BOX.h + 2)
    ctx.lineTo(fx, BOX.y + BOX.h + 12)
    ctx.stroke()
  }
  ctx.restore()

  // Recessed kraft cardboard interior
  ctx.save()
  roundRect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, BOX.r)
  const wallGrad = ctx.createLinearGradient(0, BOX.y, 0, BOX.y + BOX.h)
  wallGrad.addColorStop(0, PALETTE.boxWallTop)
  wallGrad.addColorStop(1, PALETTE.boxWallBot)
  ctx.fillStyle = wallGrad
  ctx.fill()
  ctx.clip()

  // Soft inner wall shadow (gives real cardboard box depth!)
  const topShadow = ctx.createLinearGradient(0, BOX.y, 0, BOX.y + 42)
  topShadow.addColorStop(0, PALETTE.boxInnerShadow)
  topShadow.addColorStop(1, 'rgba(84,56,28,0)')
  ctx.fillStyle = topShadow
  ctx.fillRect(BOX.x, BOX.y, BOX.w, 42)

  const leftShadow = ctx.createLinearGradient(BOX.x, 0, BOX.x + 36, 0)
  leftShadow.addColorStop(0, PALETTE.boxInnerShadow)
  leftShadow.addColorStop(1, 'rgba(84,56,28,0)')
  ctx.fillStyle = leftShadow
  ctx.fillRect(BOX.x, BOX.y, 36, BOX.h)

  // Faint cardboard kraft lines & drafting dots
  ctx.strokeStyle = 'rgba(130, 96, 56, 0.08)'
  ctx.lineWidth = 1.5
  for (let ky = BOX.y + 24; ky < BOX.y + BOX.h; ky += 36) {
    ctx.beginPath(); ctx.moveTo(BOX.x, ky); ctx.lineTo(BOX.x + BOX.w, ky); ctx.stroke()
  }

  // Subtle etched chat-history watermark sketches
  ctx.fillStyle = 'rgba(110, 78, 44, 0.055)'
  ctx.font = '800 13px ui-monospace, Menlo, monospace'
  ctx.textAlign = 'left'
  ctx.fillText('POST /api/login → 500', BOX.x + 38, BOX.y + 92)
  ctx.fillText('dbClient.ts: ECONNREFUSED :5432', BOX.x + 38, BOX.y + 114)
  roundRect(ctx, BOX.x + 30, BOX.y + 70, 290, 56, 12)
  ctx.strokeStyle = 'rgba(110, 78, 44, 0.06)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.textAlign = 'right'
  ctx.fillText('sessions.role_id FK (NOT NULL)', BOX.x + BOX.w - 38, BOX.y + 628)
  ctx.fillText('context · local snapshot', BOX.x + BOX.w - 38, BOX.y + 650)

  // Stitched inner border
  ctx.strokeStyle = 'rgba(90, 62, 34, 0.22)'
  ctx.lineWidth = 2
  ctx.setLineDash([8, 8])
  roundRect(ctx, BOX.x + 14, BOX.y + 14, BOX.w - 28, BOX.h - 28, BOX.r - 8)
  ctx.stroke()
  ctx.setLineDash([])

  // Masking tape strips holding the 4 corners!
  const drawTape = (tx, ty, rot) => {
    ctx.save()
    ctx.translate(tx, ty)
    ctx.rotate(rot)
    ctx.fillStyle = PALETTE.tape
    ctx.strokeStyle = PALETTE.tapeEdge
    ctx.lineWidth = 1.4
    ctx.fillRect(-44, -13, 88, 26)
    ctx.strokeRect(-44, -13, 88, 26)
    ctx.restore()
  }
  drawTape(BOX.x + 28, BOX.y + 24, -0.78)
  drawTape(BOX.x + BOX.w - 28, BOX.y + 24, 0.78)
  drawTape(BOX.x + 28, BOX.y + BOX.h - 24, 0.78)
  drawTape(BOX.x + BOX.w - 28, BOX.y + BOX.h - 24, -0.78)

  // Drifting warm dust motes
  for (const m of state.dustMotes) {
    const dx = Math.sin(state.time * m.speed + m.phase) * 14
    const dy = Math.cos(state.time * m.speed * 0.8 + m.phase) * 10
    ctx.fillStyle = 'rgba(255, 251, 240, 0.42)'
    ctx.beginPath(); ctx.arc(m.x + dx, m.y + dy, m.r, 0, Math.PI * 2); ctx.fill()
  }

  ctx.restore()

  // Crisp espresso ink inner box outline
  roundRect(ctx, BOX.x, BOX.y, BOX.w, BOX.h, BOX.r)
  ctx.lineWidth = 3.2
  ctx.strokeStyle = INK
  ctx.stroke()
}

function drawPin(ctx, x, y, isAuto = false, boost = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(boost, boost)
  ctx.fillStyle = 'rgba(35, 28, 22, 0.2)'
  ctx.beginPath(); ctx.arc(3, 5, 11, 0, Math.PI * 2); ctx.fill()

  ctx.fillStyle = isAuto ? PALETTE.brassLight : PALETTE.brass
  ctx.strokeStyle = INK
  ctx.lineWidth = 2.8
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke()

  ctx.fillStyle = INK
  ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = PALETTE.paper
  ctx.beginPath(); ctx.arc(-3.2, -3.2, 2.2, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

function drawHookRings(ctx, state) {
  for (const h of state.hooks) {
    const pulse = h.state === 'idle' ? 1 + Math.sin(state.time * 4) * 0.035 : 1
    ctx.save()
    ctx.translate(h.x, h.y)
    if (h.state === 'idle') {
      ctx.strokeStyle = 'rgba(216, 144, 36, 0.55)'
      ctx.lineWidth = 3
      ctx.setLineDash([10, 8])
      ctx.beginPath(); ctx.arc(0, 0, h.ringRadius * pulse, 0, Math.PI * 2); ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(242, 196, 100, 0.09)'
      ctx.beginPath(); ctx.arc(0, 0, h.ringRadius, 0, Math.PI * 2); ctx.fill()
    } else {
      ctx.strokeStyle = 'rgba(139, 119, 96, 0.28)'
      ctx.lineWidth = 2
      ctx.setLineDash([6, 8])
      ctx.beginPath(); ctx.arc(0, 0, h.ringRadius, 0, Math.PI * 2); ctx.stroke()
      ctx.setLineDash([])
    }
    ctx.restore()
    drawPin(ctx, h.x, h.y, true)
  }
}

function drawRopeChain(ctx, nodes, alpha = 1, stress = 0, boost = 1) {
  if (nodes.length < 2) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  const tracePath = (ox = 0, oy = 0) => {
    ctx.beginPath()
    ctx.moveTo(nodes[0].x + ox, nodes[0].y + oy)
    for (let i = 1; i < nodes.length; i += 1) {
      ctx.lineTo(nodes[i].x + ox, nodes[i].y + oy)
    }
  }

  // Soft box-wall drop shadow
  tracePath(5, 7)
  ctx.strokeStyle = 'rgba(35, 28, 22, 0.14)'
  ctx.lineWidth = 7 * boost
  ctx.stroke()

  // Ink outer edge
  tracePath(0, 0)
  ctx.strokeStyle = INK
  ctx.lineWidth = 8.4 * boost
  ctx.stroke()

  // Main twine body (shifts subtly toward vermilion when stretched tight!)
  tracePath(0, 0)
  ctx.strokeStyle = stress > 0.55 ? PALETTE.twineStress : PALETTE.twine
  ctx.lineWidth = 4.6 * boost
  ctx.stroke()

  // Braided twist highlight dashes
  tracePath(0, 0)
  ctx.strokeStyle = stress > 0.55 ? PALETTE.brassLight : '#DFB880'
  ctx.lineWidth = 2 * boost
  ctx.setLineDash([6 * boost, 8 * boost])
  ctx.stroke()
  ctx.setLineDash([])

  ctx.restore()
}

function drawRopesAndStubs(ctx, state, boost = 1) {
  const ropeAlpha = state.ropeReveal ?? 1
  for (const s of state.stubs) {
    const a = Math.max(0, s.life / s.maxLife)
    drawRopeChain(ctx, s.nodes, a * 0.9, 0, boost)
  }
  for (const r of state.ropes) {
    if (r.cut) continue
    if (ropeAlpha > 0.02) {
      drawRopeChain(ctx, r.nodes, ropeAlpha, r.stress, boost)
    }
    drawPin(ctx, r.ax, r.ay, r.isAuto, boost)
  }
  // Draw pins even after ropes are cut so anchors stay mounted on the box wall!
  for (const r of state.ropes) {
    if (r.cut && !r.isAuto) drawPin(ctx, r.ax, r.ay, false, boost)
  }
}

function drawAirCushions(ctx, state) {
  for (const a of state.airs) {
    ctx.save()
    ctx.translate(a.x, a.y)
    ctx.rotate(a.angle)

    // Subtle directional wind guide dots
    const active = a.puffTimer > 0
    for (let i = 1; i <= 4; i += 1) {
      const gx = 46 + i * 38
      const alpha = active ? 0.55 - i * 0.08 : 0.16
      ctx.strokeStyle = active ? `rgba(255, 251, 240, ${alpha})` : `rgba(90, 76, 62, ${alpha})`
      ctx.lineWidth = active ? 3.5 : 2
      ctx.beginPath()
      ctx.arc(gx - 28, 0, 22 + i * 10, -0.35, 0.35)
      ctx.stroke()
    }

    const sq = 1 - a.squash * 0.22
    ctx.scale(sq, 1 + a.squash * 0.16)

    // Shadow
    ctx.fillStyle = 'rgba(35, 28, 22, 0.18)'
    roundRect(ctx, -28, -22, 62, 54, 14)
    ctx.fill()

    // Brass bellows base mount
    inkedRect(ctx, -32, -26, 20, 52, 8, PALETTE.leather, 2.8)
    // Pleated leather accordion body
    inkedRect(ctx, -14, -24, 30, 48, 8, PALETTE.brass, 2.8)
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.2
    ctx.beginPath()
    ctx.moveTo(-4, -22); ctx.lineTo(-4, 22)
    ctx.moveTo(6, -22); ctx.lineTo(6, 22)
    ctx.stroke()
    // Funnel nozzle
    ctx.fillStyle = PALETTE.brassLight
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.8
    ctx.beginPath()
    ctx.moveTo(14, -15)
    ctx.lineTo(36, -8)
    ctx.lineTo(36, 8)
    ctx.lineTo(14, 15)
    ctx.closePath()
    ctx.fill(); ctx.stroke()

    // Tap cue ring
    ctx.strokeStyle = 'rgba(242, 196, 100, 0.7)'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.arc(0, 0, 42 + Math.sin(state.time * 4) * 2.5, 0, Math.PI * 2); ctx.stroke()

    ctx.restore()
  }
}

function drawBumpers(ctx, state) {
  for (const pad of state.bumpers) {
    const dx = pad.bx - pad.ax
    const dy = pad.by - pad.ay
    const len = Math.hypot(dx, dy) || 1
    const ang = Math.atan2(dy, dx)
    const cx = (pad.ax + pad.bx) / 2
    const cy = (pad.ay + pad.by) / 2
    const recoilOffset = pad.recoil * 7

    ctx.save()
    ctx.translate(cx - pad.normalX * recoilOffset, cy - pad.normalY * recoilOffset)
    ctx.rotate(ang)

    // Shadow
    ctx.fillStyle = 'rgba(35, 28, 22, 0.2)'
    roundRect(ctx, -len / 2 + 4, -8, len, 22, 10)
    ctx.fill()

    // Tiny brass spring coils underneath
    ctx.strokeStyle = PALETTE.bronze
    ctx.lineWidth = 3
    for (const sx of [-len * 0.3, len * 0.3]) {
      ctx.beginPath()
      ctx.moveTo(sx - 6, 8)
      ctx.lineTo(sx + 6, 13)
      ctx.lineTo(sx - 6, 18)
      ctx.stroke()
    }

    // Main spring cushion
    inkedRect(ctx, -len / 2, -10, len, 20, 10, PALETTE.oliveBright, 3.2)
    // Specular stitching
    ctx.strokeStyle = PALETTE.oliveSoft
    ctx.lineWidth = 2.5
    ctx.setLineDash([8, 6])
    ctx.beginPath(); ctx.moveTo(-len / 2 + 16, -2); ctx.lineTo(len / 2 - 16, -2); ctx.stroke()
    ctx.setLineDash([])

    ctx.restore()
  }
}

function drawHazards(ctx, state) {
  for (const hz of state.hazards) {
    if (hz.type === 'shredder') {
      // Guide track rail behind oscillating shredder
      ctx.save()
      ctx.strokeStyle = 'rgba(35, 28, 22, 0.28)'
      ctx.lineWidth = 6
      ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(hz.ax, hz.ay); ctx.lineTo(hz.bx, hz.by); ctx.stroke()
      ctx.strokeStyle = 'rgba(255, 251, 240, 0.5)'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 8])
      ctx.beginPath(); ctx.moveTo(hz.ax, hz.ay); ctx.lineTo(hz.bx, hz.by); ctx.stroke()
      ctx.setLineDash([])

      const pos = getHazardPos(hz, state.time)
      ctx.translate(pos.x, pos.y)

      // Rotating saw teeth disc
      ctx.save()
      ctx.rotate(state.time * 5.2)
      ctx.fillStyle = PALETTE.vermilion
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.8
      ctx.beginPath()
      const teeth = 10
      for (let i = 0; i < teeth * 2; i += 1) {
        const a = (i / (teeth * 2)) * Math.PI * 2
        const rr = i % 2 === 0 ? hz.r + 5 : hz.r - 5
        const px = Math.cos(a) * rr
        const py = Math.sin(a) * rr
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath(); ctx.fill(); ctx.stroke()
      ctx.restore()

      // Center warning badge
      ctx.fillStyle = INK
      ctx.beginPath(); ctx.arc(0, 0, hz.r * 0.56, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = PALETTE.brassLight
      ctx.font = '900 8.5px ui-monospace, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(hz.label, 0, 3)
      ctx.restore()
    } else {
      // Static 429 spike wall
      ctx.save()
      ctx.translate(hz.x, hz.y)
      ctx.rotate(hz.angle)
      const hw = hz.w / 2
      const hh = hz.h / 2

      // Shadow
      ctx.fillStyle = 'rgba(35, 28, 22, 0.2)'
      roundRect(ctx, -hw + 5, -hh + 6, hz.w, hz.h, 8)
      ctx.fill()

      // Main vermilion post
      inkedRect(ctx, -hw, -hh, hz.w, hz.h, 8, PALETTE.vermilion, 3)

      // Top & side sawtooth spikes
      ctx.fillStyle = PALETTE.brassLight
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.2
      for (let sy = -hh + 22; sy < hh - 12; sy += 24) {
        ctx.beginPath()
        ctx.moveTo(-hw, sy - 8)
        ctx.lineTo(-hw - 10, sy)
        ctx.lineTo(-hw, sy + 8)
        ctx.closePath(); ctx.fill(); ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(hw, sy - 8)
        ctx.lineTo(hw + 10, sy)
        ctx.lineTo(hw, sy + 8)
        ctx.closePath(); ctx.fill(); ctx.stroke()
      }
      // Top crown teeth
      ctx.beginPath()
      ctx.moveTo(-hw + 4, -hh)
      ctx.lineTo(-hw + hz.w * 0.25, -hh - 12)
      ctx.lineTo(0, -hh)
      ctx.lineTo(hw - hz.w * 0.25, -hh - 12)
      ctx.lineTo(hw - 4, -hh)
      ctx.closePath(); ctx.fill(); ctx.stroke()

      // 429 placard
      inkedRect(ctx, -hw + 3, -hh + 14, hz.w - 6, 24, 6, INK, 0)
      ctx.fillStyle = PALETTE.brassLight
      ctx.font = '900 11px ui-monospace, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.fillText(hz.label, 0, -hh + 30)
      ctx.restore()
    }
  }
}

function drawChips(ctx, state, boost = 1) {
  for (const c of state.chips) {
    if (c.collected && c.flyTimer >= 1) continue
    if (c.plotVisible === false) {
      // Subtle dashed landing slot showing where this scraped chip will plot!
      ctx.save()
      ctx.translate(c.x, c.y)
      ctx.scale(boost, boost)
      ctx.strokeStyle = 'rgba(150, 93, 14, 0.32)'
      ctx.lineWidth = 2
      ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke()
      ctx.setLineDash([])
      ctx.restore()
      continue
    }
    const bob = c.collected ? 0 : Math.sin(c.bobPhase) * 4.5
    const pop = c.plotScale ?? 1
    const scale = (c.collected ? 1 + c.flyTimer * 0.5 : 1) * pop * boost
    const alpha = c.collected ? 1 - c.flyTimer : 1

    ctx.save()
    ctx.globalAlpha = Math.max(0, alpha)
    ctx.translate(c.x, c.y + bob)
    ctx.scale(scale, scale)

    // Soft halo
    ctx.fillStyle = 'rgba(242, 196, 100, 0.26)'
    ctx.beginPath(); ctx.arc(0, 0, 29 + Math.sin(c.bobPhase * 1.3) * 2, 0, Math.PI * 2); ctx.fill()

    // Stamp seal body (round star-chip with notched outer ring)
    ctx.fillStyle = c.fill
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.8
    ctx.beginPath()
    const pts = 12
    for (let i = 0; i < pts * 2; i += 1) {
      const a = (i / (pts * 2)) * Math.PI * 2 + state.time * 0.45
      const rr = i % 2 === 0 ? 22 : 18
      const px = Math.cos(a) * rr
      const py = Math.sin(a) * rr
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.closePath(); ctx.fill(); ctx.stroke()

    ctx.fillStyle = PALETTE.paper
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill()

    ctx.fillStyle = INK
    ctx.font = '900 7.5px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(c.label, 0, 2.8)
    ctx.restore()
  }
}

const LOGO_PATH_CACHE = {}

function getLogoPath2D(id) {
  if (typeof Path2D === 'undefined') return null
  if (!LOGO_PATH_CACHE[id] && AI_LOGO_PATHS[id]) {
    LOGO_PATH_CACHE[id] = new Path2D(AI_LOGO_PATHS[id])
  }
  return LOGO_PATH_CACHE[id] || null
}

function drawTargetAI(ctx, state, boost = 1) {
  const tg = state.target
  const p = AI_PERSONAS[tg.persona] || AI_PERSONAS.chatgpt
  const cap = state.capsule

  ctx.save()
  ctx.translate(tg.x, tg.y + tg.bounceY)
  ctx.scale(boost, boost)

  // Soft shadow + wide folded paper coaster base with unclipped domain label
  ctx.fillStyle = 'rgba(35, 28, 22, 0.17)'
  ctx.beginPath(); ctx.ellipse(0, 48, 66, 13, 0, 0, Math.PI * 2); ctx.fill()

  ctx.font = '900 10px ui-monospace, Menlo, monospace'
  const domainText = p.domain === 'gemini.google.com' ? 'gemini.google' : p.domain
  const coasterW = Math.max(106, ctx.measureText(domainText).width + 26)
  inkedRect(ctx, -coasterW / 2, 31, coasterW, 21, 10.5, PALETTE.manila, 2.5)
  ctx.fillStyle = p.trim
  ctx.textAlign = 'center'
  ctx.fillText(domainText, 0, 45)

  // Cute stubby inked feet standing on the coaster
  inkedRect(ctx, -28, 22, 16, 12, 5, p.trim, 2.4)
  inkedRect(ctx, 12, 22, 16, 12, 5, p.trim, 2.4)

  // ── The Official AI Platform Logo IS the Character! ───────────────────────
  const chew = tg.mood === 'eating' ? Math.sin(tg.chewPhase) * 0.07 : 0
  const breathe = tg.mood === 'idle' ? Math.sin(state.time * 3.1) * 0.018 : 0
  ctx.save()
  ctx.translate(0, -18)
  ctx.scale(1 + chew + breathe, 1 - chew - breathe)

  const logoScale = p.id === 'gemini' ? 4.5 : p.id === 'claude' ? 4.35 : 4.25
  const logoPath = getLogoPath2D(p.id)

  // Die-cut drop shadow behind the logo
  if (logoPath) {
    ctx.save()
    ctx.translate(4, 6)
    ctx.scale(logoScale, logoScale)
    ctx.translate(-12, -12)
    ctx.fillStyle = 'rgba(35, 28, 22, 0.16)'
    ctx.fill(logoPath)
    ctx.restore()
  }

  // Subtle cream/tinted backing for open-center marks so the face reads crisply
  if (p.id === 'chatgpt' || p.id === 'grok' || p.id === 'perplexity') {
    ctx.fillStyle = p.belly
    ctx.beginPath()
    if (p.id === 'perplexity') {
      roundRect(ctx, -33, -29, 66, 58, 12)
    } else {
      ctx.arc(0, 0, p.id === 'grok' ? 30 : 28, 0, Math.PI * 2)
    }
    ctx.fill()
  }

  // Crisp hand-inked sticker outline + exact AI platform logo fill!
  if (logoPath) {
    ctx.save()
    ctx.scale(logoScale, logoScale)
    ctx.translate(-12, -12)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.strokeStyle = INK
    ctx.lineWidth = p.id === 'gemini' ? 1.85 : p.id === 'perplexity' ? 1.3 : 1.5
    ctx.stroke(logoPath)
    ctx.fillStyle = p.body
    ctx.fill(logoPath)
    ctx.restore()
  }

  // ── Expressive Cartoon Eyes & Smile right on the AI Logo! ─────────────────
  const eyeY = -6
  const mouthY = 13
  const eyeSpacing = 14

  // Happy rosy cheeks while eating
  if (tg.mood === 'eating') {
    ctx.fillStyle = 'rgba(222, 76, 50, 0.42)'
    ctx.beginPath(); ctx.ellipse(-22, 7, 6.5, 3.8, 0, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(22, 7, 6.5, 3.8, 0, 0, Math.PI * 2); ctx.fill()
  }

  // Big glossy white eyes with bold ink outline (pop sharply on any logo color!)
  const lookAng = Math.atan2(cap.y - (tg.y - 24), cap.x - tg.x)
  for (const ex of [-eyeSpacing, eyeSpacing]) {
    if (tg.blinking) {
      // Tiny paper backing stroke so curved blink reads sharply on dark logos (e.g. Grok)
      ctx.strokeStyle = PALETTE.paper
      ctx.lineWidth = 6.5
      ctx.lineCap = 'round'
      ctx.beginPath(); ctx.arc(ex, eyeY - 1, 7.5, 0.22, Math.PI - 0.22); ctx.stroke()
      ctx.strokeStyle = INK
      ctx.lineWidth = 3
      ctx.beginPath(); ctx.arc(ex, eyeY - 1, 7.5, 0.22, Math.PI - 0.22); ctx.stroke()
    } else {
      ctx.fillStyle = PALETTE.paper
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.8
      ctx.beginPath(); ctx.arc(ex, eyeY, 10.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      const px = ex + Math.cos(lookAng) * 3.5
      const py = eyeY + Math.sin(lookAng) * 3.5
      ctx.fillStyle = p.eye
      ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = PALETTE.paper
      ctx.beginPath(); ctx.arc(px - 1.5, py - 1.5, 1.6, 0, Math.PI * 2); ctx.fill()
    }
  }

  // Smile / hungry open mouth with crisp cream-backing halo on dark logos so it always pops!
  const strokeSmile = (drawArc) => {
    ctx.lineCap = 'round'
    ctx.strokeStyle = PALETTE.paper
    ctx.lineWidth = 6.8
    ctx.beginPath(); drawArc(); ctx.stroke()
    ctx.strokeStyle = INK
    ctx.lineWidth = 3.2
    ctx.beginPath(); drawArc(); ctx.stroke()
  }

  if (tg.mood === 'sad') {
    strokeSmile(() => ctx.arc(0, mouthY + 9, 10, Math.PI * 1.15, Math.PI * 1.85))
    inkedRect(ctx, 32, -52, 26, 22, 8, PALETTE.paper, 2.2)
    ctx.fillStyle = PALETTE.vermilion
    ctx.font = '900 13px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('?', 45, -36)
  } else if (tg.mouthOpen > 0.14) {
    const mh = 8 + tg.mouthOpen * 22
    const mw = 22 + tg.mouthOpen * 12
    ctx.fillStyle = '#381C14'
    ctx.strokeStyle = PALETTE.paper
    ctx.lineWidth = 5.4
    roundRect(ctx, -mw / 2, mouthY - mh / 2, mw, mh, Math.min(11, mh / 2))
    ctx.stroke()
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.8
    ctx.fill(); ctx.stroke()
    ctx.fillStyle = PALETTE.paper
    ctx.fillRect(-mw * 0.25, mouthY - mh / 2 + 2, 6, 4.5)
    ctx.fillRect(mw * 0.25 - 6, mouthY - mh / 2 + 2, 6, 4.5)
  } else if (tg.mood === 'eating') {
    strokeSmile(() => ctx.arc(0, mouthY - 3, 12, 0.2, Math.PI - 0.2))
  } else {
    strokeSmile(() => ctx.arc(0, mouthY - 5, 11, 0.25, Math.PI - 0.25))
  }

  ctx.restore()
  ctx.restore()
}

function drawCapsule(ctx, state, boost = 1) {
  const cap = state.capsule
  if (cap.broken) return
  if (state.phase === 'win') return

  if (state.capsulePlotVisible === false) {
    ctx.save()
    ctx.translate(cap.x, cap.y)
    ctx.scale(boost, boost)
    ctx.strokeStyle = 'rgba(150, 93, 14, 0.38)'
    ctx.lineWidth = 2.4
    ctx.setLineDash([6, 5])
    ctx.beginPath(); ctx.arc(0, 0, cap.r, 0, Math.PI * 2); ctx.stroke()
    ctx.setLineDash([])
    ctx.restore()
    return
  }

  const srcP = AI_PERSONAS[state.sourcePersona || state.level.from] || AI_PERSONAS.claude
  const logoPath = getLogoPath2D(srcP.id)
  const plotPop = state.capsulePlotScale ?? 1

  ctx.save()
  ctx.translate(cap.x, cap.y)
  ctx.rotate(cap.angle)
  ctx.scale(cap.squashX * plotPop * boost, cap.squashY * plotPop * boost)

  // Soft box shadow
  ctx.fillStyle = 'rgba(35, 28, 22, 0.22)'
  ctx.beginPath(); ctx.arc(5, 7, cap.r + 2, 0, Math.PI * 2); ctx.fill()

  // Outer vibrant ring in the selected FROM AI platform's brand color
  ctx.fillStyle = srcP.body
  ctx.strokeStyle = INK
  ctx.lineWidth = 3.2
  ctx.beginPath(); ctx.arc(0, 0, cap.r + 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke()

  // Glossy light medallion center so the official AI logo reads crystal-clear
  const innerR = cap.r - 3.5
  const grad = ctx.createRadialGradient(-6, -7, 2, 0, 0, innerR + 1)
  grad.addColorStop(0, PALETTE.paper)
  grad.addColorStop(0.75, srcP.belly)
  grad.addColorStop(1, srcP.belly)
  ctx.fillStyle = grad
  ctx.strokeStyle = srcP.trim
  ctx.lineWidth = 1.6
  ctx.beginPath(); ctx.arc(0, 0, innerR, 0, Math.PI * 2); ctx.fill(); ctx.stroke()

  // Exact official FROM AI platform logo inside the ball!
  if (logoPath) {
    const logoSize = srcP.id === 'gemini' ? 30 : srcP.id === 'claude' ? 28 : 26
    const s = logoSize / 24
    ctx.save()
    ctx.translate(0, -1)
    ctx.scale(s, s)
    ctx.translate(-12, -12)
    ctx.fillStyle = srcP.body
    ctx.fill(logoPath)
    ctx.restore()
  } else {
    ctx.fillStyle = srcP.body
    ctx.font = '900 13px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(srcP.short, 0, 5)
  }

  // Specular candy-ball gloss arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(-4, -5, cap.r - 6, Math.PI * 1.06, Math.PI * 1.46)
  ctx.stroke()

  // Tiny stamped context pill along the bottom edge
  inkedRect(ctx, -17, cap.r - 7, 34, 13, 5, PALETTE.paper, 1.8)
  ctx.fillStyle = INK
  ctx.font = '900 6.8px ui-monospace, Menlo, monospace'
  ctx.textAlign = 'center'
  ctx.fillText('con_01', 0, cap.r + 2)

  ctx.restore()
}

function drawBubbles(ctx, state) {
  for (const b of state.bubbles) {
    if (b.state === 'popped') continue
    const captured = b.state === 'captured'
    const rad = b.r + (captured ? Math.sin(state.time * 6) * 2.2 : 0)

    ctx.save()
    ctx.translate(b.x, b.y)

    const g = ctx.createRadialGradient(-rad * 0.3, -rad * 0.35, 6, 0, 0, rad)
    g.addColorStop(0, 'rgba(255, 253, 245, 0.72)')
    g.addColorStop(0.75, 'rgba(251, 240, 214, 0.34)')
    g.addColorStop(1, 'rgba(216, 144, 36, 0.25)')
    ctx.fillStyle = g
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill()

    ctx.strokeStyle = captured ? PALETTE.brass : 'rgba(216, 144, 36, 0.8)'
    ctx.lineWidth = captured ? 3.2 : 2.6
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke()

    // Specular curved glint
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(-rad * 0.1, -rad * 0.1, rad * 0.68, Math.PI * 1.08, Math.PI * 1.42)
    ctx.stroke()

    if (captured) {
      inkedRect(ctx, -20, -rad - 22, 40, 16, 6, PALETTE.paper, 2)
      ctx.fillStyle = INK
      ctx.font = '900 8px ui-monospace, Menlo, monospace'
      ctx.textAlign = 'center'
      ctx.fillText('TAP', 0, -rad - 11)
    }

    ctx.restore()
  }
}

function drawBugs(ctx, state) {
  for (const bg of state.bugs) {
    ctx.save()
    ctx.translate(bg.x, bg.y)
    ctx.rotate(bg.rot)

    // Wriggling legs
    const wig = Math.sin(bg.legPhase) * 3.5
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    for (const side of [-1, 1]) {
      for (const oy of [-6, 0, 6]) {
        ctx.beginPath()
        ctx.moveTo(side * 9, oy)
        ctx.lineTo(side * 19, oy + wig * (oy === 0 ? -1 : 1))
        ctx.stroke()
      }
    }

    // Bug shell
    ctx.fillStyle = INK
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2); ctx.fill()
    // Vermilion eyes
    ctx.fillStyle = PALETTE.vermilionBright
    ctx.beginPath(); ctx.arc(-4, 5, 3, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(4, 5, 3, 0, Math.PI * 2); ctx.fill()
    // Tiny highlight
    ctx.fillStyle = 'rgba(255, 251, 240, 0.35)'
    ctx.beginPath(); ctx.ellipse(-4, -5, 3, 5, -0.3, 0, Math.PI * 2); ctx.fill()

    ctx.restore()
  }
}

function drawHintLines(ctx, state, boost = 1) {
  if (state.mode === 'scrap') return
  if (!state.hintVisible && !(state.level.autoHint && !state.hasCutOnce)) return
  if (state.phase !== 'play' && state.phase !== 'title') return
  const lines = state.level.hintLines || []
  for (const l of lines) {
    ctx.save()
    ctx.strokeStyle = PALETTE.vermilion
    ctx.lineWidth = 3.5 * boost
    ctx.lineCap = 'round'
    ctx.setLineDash([10 * boost, 9 * boost])
    ctx.lineDashOffset = -state.time * 42
    ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke()
    ctx.setLineDash([])

    // Gliding brass scissor pip along the dashed cut guide
    const p = (Math.sin(state.time * 2.6) + 1) * 0.5
    const sx = l.x1 + (l.x2 - l.x1) * p
    const sy = l.y1 + (l.y2 - l.y1) * p
    ctx.translate(sx, sy)
    ctx.scale(boost, boost)
    ctx.fillStyle = PALETTE.paper
    ctx.strokeStyle = INK
    ctx.lineWidth = 2.4
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.fillStyle = PALETTE.vermilion
    ctx.font = '900 10px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText('✂', 0, 4)
    ctx.restore()
  }
}

function drawSwipeTrail(ctx, state) {
  const tr = state.swipeTrail
  if (tr.length < 2) return
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  for (let i = 1; i < tr.length; i += 1) {
    const a = tr[i - 1]
    const b = tr[i]
    const life = Math.max(0, b.life / b.maxLife)
    // Dark outline
    ctx.strokeStyle = `rgba(35, 28, 22, ${life * 0.45})`
    ctx.lineWidth = 2 + life * 11
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    // Glowing golden blade ribbon
    ctx.strokeStyle = `rgba(242, 196, 100, ${life * 0.9})`
    ctx.lineWidth = 1.5 + life * 7
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    // Crisp white core
    ctx.strokeStyle = `rgba(255, 251, 240, ${life})`
    ctx.lineWidth = 1 + life * 3
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
  }
  ctx.restore()
}

function drawParticlesAndPopups(ctx, state) {
  for (const pt of state.particles) {
    const a = Math.max(0, pt.life / pt.maxLife)
    ctx.save()
    ctx.globalAlpha = a
    ctx.translate(pt.x, pt.y)
    ctx.rotate(pt.rot)
    ctx.fillStyle = pt.color
    if (pt.shape === 'circle') {
      ctx.beginPath(); ctx.arc(0, 0, pt.size, 0, Math.PI * 2); ctx.fill()
    } else if (pt.shape === 'streak') {
      ctx.fillRect(-pt.size * 2.2, -pt.size * 0.35, pt.size * 4.4, pt.size * 0.7)
    } else {
      ctx.fillRect(-pt.size, -pt.size * 0.6, pt.size * 2, pt.size * 1.2)
    }
    ctx.restore()
  }

  for (const pop of state.popups) {
    const a = Math.min(1, (pop.life / pop.maxLife) * 2.1)
    ctx.save()
    ctx.globalAlpha = a
    ctx.translate(pop.x, pop.y)
    ctx.scale(pop.scale, pop.scale)
    ctx.font = '900 12px ui-monospace, Menlo, monospace'
    const w = ctx.measureText(pop.text).width + 20
    inkedRect(ctx, -w / 2, -13, w, 24, 9, pop.bg, 2.4)
    ctx.fillStyle = pop.fg
    ctx.textAlign = 'center'
    ctx.fillText(pop.text, 0, 3.5)
    ctx.restore()
  }
}

export function shouldShowDeskPanels(width, height) {
  return width >= 900 && width >= height * 0.95
}

export function computeViewportTransform(width, height) {
  // On narrow/portrait/small-tablet screens, zoom snugly around the inner BOX so the puzzle is
  // large, legible, and easy to swipe. On tall portrait phones, gently expand vertical playfield
  // spacing (yStretch) so chips, ropes, and the Target AI have generous breathing room while
  // every sprite stays perfectly circular.
  const showPanels = shouldShowDeskPanels(width, height)
  const yStretch =
    !showPanels && height > width * 1.18
      ? Math.min(1.34, Math.max(1.0, (height / width) * 0.62))
      : 1
  const refW = showPanels ? WORLD_W + 210 : BOX.w + 14
  const refH = showPanels ? WORLD_H : BOX.h * yStretch + 24
  const scale = Math.min(width / refW, height / refH)
  const offsetX = width / 2 - (WORLD_W / 2) * scale
  const offsetY = height / 2 - (WORLD_H / 2) * scale
  return { scale, offsetX, offsetY, yStretch }
}

export function mapWorldY(y, yStretch = 1) {
  if (yStretch === 1) return y
  const cy = WORLD_H * 0.5
  return cy + (y - cy) * yStretch
}

export function screenToWorld(clientX, clientY, rect) {
  const lx = clientX - rect.left
  const ly = clientY - rect.top
  const { scale, offsetX, offsetY, yStretch = 1 } = computeViewportTransform(rect.width, rect.height)
  const rawX = (lx - offsetX) / scale
  const rawY = (ly - offsetY) / scale
  const cy = WORLD_H * 0.5
  return {
    x: rawX,
    y: yStretch === 1 ? rawY : cy + (rawY - cy) / yStretch,
  }
}

const SOURCE_LIMIT_WARNINGS = {
  claude: { badge: 'context window full', cap: '200K / 200K', sub: 'Message limit reached' },
  chatgpt: { badge: 'LIMIT REACHED', cap: '128K / 128K', sub: 'Chat limit · Start new' },
  gemini: { badge: 'TOKEN CAP HIT', cap: '100% FULL', sub: 'Window exhausted' },
  grok: { badge: '429 RATE LIMIT', cap: '100% FULL', sub: 'Try again later' },
  perplexity: { badge: 'THREAD FULL', cap: 'MAX TURNS', sub: 'Limit reached' },
}

function drawDeskSidePanels(ctx, state) {
  if (state.isTitle) return
  const fromP = AI_PERSONAS[state.sourcePersona || state.level.from] || AI_PERSONAS.claude
  const toP = AI_PERSONAS[state.target.persona] || AI_PERSONAS.chatgpt
  const warn = SOURCE_LIMIT_WARNINGS[fromP.id] || SOURCE_LIMIT_WARNINGS.claude
  const scrape = state.scrapeProgress
  const inject = state.injectProgress
  const stage = state.pipelineStage
  const pulse = 0.5 + 0.5 * Math.sin(state.time * 5.2)

  const drawTinyLogo = (id, cx, cy, size, color) => {
    const lp = getLogoPath2D(id)
    if (!lp) return
    ctx.save()
    ctx.translate(cx, cy)
    const s = size / 24
    ctx.scale(s, s)
    ctx.translate(-12, -12)
    ctx.fillStyle = color
    ctx.fill(lp)
    ctx.restore()
  }

  const drawPanelFrame = (x, y, w, h, headerBg, headerText, headerColor) => {
    // Card shadow
    ctx.fillStyle = 'rgba(35, 28, 22, 0.14)'
    roundRect(ctx, x + 4, y + 6, w, h, 14)
    ctx.fill()

    // Clipped interior so header tab sits flush with zero corner bleed!
    ctx.save()
    roundRect(ctx, x, y, w, h, 14)
    ctx.fillStyle = PALETTE.paper
    ctx.fill()
    ctx.clip()

    ctx.fillStyle = headerBg
    ctx.fillRect(x, y, w, 26)
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x + w, y + 26); ctx.stroke()
    ctx.restore()

    // Crisp outer espresso border drawn cleanly on top
    roundRect(ctx, x, y, w, h, 14)
    ctx.lineWidth = 2.6
    ctx.strokeStyle = INK
    ctx.stroke()

    ctx.fillStyle = headerColor
    ctx.font = '900 8px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(headerText, x + w / 2, y + 16.5)
  }

  const drawExternalTag = (cx, cy, text, bg, fg, borderColor = INK, rot = 0, font = '900 8.8px ui-monospace, Menlo, monospace') => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(rot)
    ctx.font = font
    const tw = Math.max(66, ctx.measureText(text).width + 20)
    const th = 22
    // Crisp drop shadow so tag clearly floats outside the panel box!
    ctx.fillStyle = 'rgba(35, 28, 22, 0.22)'
    roundRect(ctx, -tw / 2 + 2.5, -th / 2 + 3.5, tw, th, 999)
    ctx.fill()
    inkedRect(ctx, -tw / 2, -th / 2, tw, th, 999, bg, 2.2, borderColor)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.fillText(text, 0, 3.2)
    ctx.restore()
  }

  // ── LEFT DESK PANEL: ENLARGED SOURCE AI (External Warning Tags!) ──────────
  const lx = -84
  const ly = 114
  const lw = 198
  const lh = 492

  drawPanelFrame(lx, ly, lw, lh, fromP.belly, '1 · SOURCE CHAT', fromP.trim)

  // Spacious identity header inside panel
  ctx.fillStyle = PALETTE.paper
  ctx.strokeStyle = fromP.body
  ctx.lineWidth = 2.6
  ctx.beginPath(); ctx.arc(lx + 34, ly + 56, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  drawTinyLogo(fromP.id, lx + 34, ly + 56, 22, fromP.body)

  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.font = '900 14px system-ui, sans-serif'
  ctx.fillText(fromP.name, lx + 62, ly + 52)
  ctx.fillStyle = PALETTE.inkFaint
  ctx.font = '700 9.5px ui-monospace, Menlo, monospace'
  ctx.fillText(fromP.domain === 'gemini.google.com' ? 'gemini.google' : fromP.domain, lx + 62, ly + 66)

  // Context window meter bar (clean inside panel, maxed out at 100%)
  const barX = lx + 14
  const barY = ly + 92
  const barW = lw - 28
  ctx.textAlign = 'left'
  ctx.fillStyle = PALETTE.inkSoft
  ctx.font = '900 8px ui-monospace, Menlo, monospace'
  ctx.fillText('CTX WINDOW', barX, barY)
  ctx.textAlign = 'right'
  ctx.fillStyle = PALETTE.vermilion
  ctx.fillText(warn.cap, barX + barW, barY)

  inkedRect(ctx, barX, barY + 6, barW, 11, 5.5, PALETTE.manila, 1.8, INK)
  roundRect(ctx, barX + 2, barY + 8, barW - 4, 7, 3.5)
  const meterGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0)
  meterGrad.addColorStop(0, PALETTE.brass)
  meterGrad.addColorStop(0.5, PALETTE.copper)
  meterGrad.addColorStop(1, PALETTE.vermilion)
  ctx.fillStyle = meterGrad
  ctx.fill()

  // Large, readable mini scraped chat transcript window!
  const winX = lx + 12
  const winY = ly + 120
  const winW = lw - 24
  const winH = 236
  inkedRect(ctx, winX, winY, winW, winH, 11, PALETTE.manila, 2.1)

  const chipLabels = state.chips.map((c) => c.detail || c.label)
  const bubbles = [
    { y: 12, w: 128, right: false, who: 'YOU', text: chipLabels[0] || 'ShipList auth' },
    { y: 54, w: 138, right: true, who: fromP.short.toUpperCase(), text: chipLabels[1] || 'React + PG16' },
    { y: 96, w: 132, right: false, who: 'YOU', text: chipLabels[2] || ':5432 / 401' },
    { y: 138, w: 140, right: true, who: fromP.short.toUpperCase(), text: 'Tried Docker, CORS' },
    { y: 180, w: 118, right: false, who: 'YOU', text: 'Continue fixing…' },
  ]
  bubbles.forEach((b, i) => {
    const bx = b.right ? winX + winW - 9 - b.w : winX + 9
    const scanned = scrape >= (i + 1) / bubbles.length
    inkedRect(
      ctx,
      bx,
      winY + b.y,
      b.w,
      32,
      7,
      scanned ? (b.right ? PALETTE.brassSoft : PALETTE.paper) : '#E5D8C2',
      scanned ? 1.7 : 1.0,
      scanned ? fromP.body : 'rgba(35,28,22,0.2)'
    )
    ctx.textAlign = 'left'
    ctx.fillStyle = b.right ? fromP.trim : PALETTE.inkFaint
    ctx.font = '900 7px ui-monospace, Menlo, monospace'
    ctx.fillText(b.who, bx + 8, winY + b.y + 11.5)
    ctx.fillStyle = scanned ? INK : PALETTE.inkSoft
    ctx.font = '800 8.8px ui-monospace, Menlo, monospace'
    ctx.fillText(b.text.slice(0, 18), bx + 8, winY + b.y + 24)
  })

  // Animated vertical laser scan beam sweeping during scraping!
  if (scrape < 1) {
    const beamY = winY + 8 + scrape * (winH - 16)
    const beamGrad = ctx.createLinearGradient(0, beamY - 16, 0, beamY + 16)
    beamGrad.addColorStop(0, 'rgba(216, 144, 36, 0)')
    beamGrad.addColorStop(0.5, 'rgba(216, 144, 36, 0.72)')
    beamGrad.addColorStop(1, 'rgba(216, 144, 36, 0)')
    ctx.fillStyle = beamGrad
    ctx.fillRect(winX + 2, beamY - 16, winW - 4, 32)
    ctx.strokeStyle = PALETTE.vermilion
    ctx.lineWidth = 2.4
    ctx.beginPath(); ctx.moveTo(winX + 4, beamY); ctx.lineTo(winX + winW - 4, beamY); ctx.stroke()
  }

  // Status badge inside left panel
  const scrapedDone = scrape >= 1
  inkedRect(
    ctx,
    lx + 12,
    ly + 370,
    lw - 24,
    28,
    9,
    scrapedDone ? PALETTE.oliveSoft : PALETTE.brassSoft,
    2.2,
    scrapedDone ? PALETTE.olive : PALETTE.bronze
  )
  ctx.fillStyle = scrapedDone ? PALETTE.olive : PALETTE.bronze
  ctx.font = '900 9.5px ui-monospace, Menlo, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(scrapedDone ? '✓ SAVED con_01' : 'SCRAPING CHAT…', lx + lw / 2, ly + 388)

  // Live checklist of the 3 context chips scraped from this chat
  state.chips.forEach((c, idx) => {
    const cy = ly + 408 + idx * 24
    inkedRect(ctx, lx + 12, cy, lw - 24, 20, 6, c.collected ? c.fill : PALETTE.manila, 1.6)
    ctx.fillStyle = c.collected ? INK : PALETTE.inkFaint
    ctx.font = '800 8.8px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'left'
    const rowTxt = c.collected ? `✓ ${c.label}: ${c.detail}` : `○ ${c.label}: ${c.detail}`
    ctx.fillText(rowTxt.slice(0, 22), lx + 20, cy + 13)
  })
  ctx.textAlign = 'center'

  // ── EXTERNAL WARNING TAGS FLOATING OUTSIDE THE SOURCE CHAT BOX! ───────────
  const warnBg = pulse > 0.5 ? PALETTE.vermilion : PALETTE.vermilionBright
  // 1) Top warning banner floating above the panel box
  drawExternalTag(lx + lw / 2, ly - 24, `! ${warn.badge}`, warnBg, PALETTE.paper, INK, -0.025, '900 10px ui-monospace, Menlo, monospace')
  // 2) Secondary status sticker floating near bottom outside the panel box
  drawExternalTag(lx + lw / 2, ly + lh + 24, `${warn.sub} · Transfer →`, PALETTE.blush, PALETTE.vermilionDeep, PALETTE.vermilion, 0.015, '900 8.2px ui-monospace, Menlo, monospace')

  // ── RIGHT DESK PANEL: ENLARGED TARGET AI (Matching External Readiness Tag!) ─
  const rx = WORLD_W - 114
  const ry = 114
  const rw = 198
  const rh = 492
  const isDone = stage === 'done'
  const isInj = stage === 'inject'

  drawPanelFrame(rx, ry, rw, rh, toP.belly, '3 · TARGET AI', toP.trim)

  // Spacious identity header
  ctx.fillStyle = PALETTE.paper
  ctx.strokeStyle = toP.body
  ctx.lineWidth = isInj || isDone ? 3.4 : 2.6
  ctx.beginPath(); ctx.arc(rx + 34, ry + 56, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
  drawTinyLogo(toP.id, rx + 34, ry + 56, 22, toP.body)

  ctx.textAlign = 'left'
  ctx.fillStyle = INK
  ctx.font = '900 14px system-ui, sans-serif'
  ctx.fillText(toP.name, rx + 62, ry + 52)
  ctx.fillStyle = PALETTE.inkFaint
  ctx.font = '700 9.5px ui-monospace, Menlo, monospace'
  ctx.fillText(toP.domain === 'gemini.google.com' ? 'gemini.google' : toP.domain, rx + 62, ry + 66)

  // Fresh context meter bar (0% → 18% on inject!)
  const rBarX = rx + 14
  const rBarY = ry + 92
  const rBarW = rw - 28
  const usedPct = Math.round(inject * 18)
  ctx.textAlign = 'left'
  ctx.fillStyle = PALETTE.inkSoft
  ctx.font = '900 8px ui-monospace, Menlo, monospace'
  ctx.fillText('CTX WINDOW', rBarX, rBarY)
  ctx.textAlign = 'right'
  ctx.fillStyle = PALETTE.olive
  ctx.fillText(`${usedPct}% USED`, rBarX + rBarW, rBarY)

  inkedRect(ctx, rBarX, rBarY + 6, rBarW, 11, 5.5, PALETTE.manila, 1.8, INK)
  if (usedPct > 0) {
    roundRect(ctx, rBarX + 2, rBarY + 8, Math.max(10, (rBarW - 4) * (usedPct / 100)), 7, 3.5)
    ctx.fillStyle = PALETTE.oliveBright
    ctx.fill()
  }

  // Target chat prompt box / con_01.md file-attachment dropzone!
  const dropX = rx + 12
  const dropY = ry + 120
  const dropW = rw - 24
  const dropH = 236
  const attached = inject >= 0.45
  inkedRect(ctx, dropX, dropY, dropW, dropH, 11, attached ? toP.belly : PALETTE.manila, 2.1)

  // Attachment card slot
  ctx.save()
  ctx.strokeStyle = attached ? toP.body : PALETTE.inkFaint
  ctx.lineWidth = 2.2
  if (!attached) ctx.setLineDash([6, 5])
  roundRect(ctx, dropX + 10, dropY + 14, dropW - 20, 68, 9)
  if (attached) {
    ctx.fillStyle = PALETTE.paper
    ctx.fill()
  }
  ctx.stroke()
  ctx.setLineDash([])
  ctx.restore()

  ctx.textAlign = 'center'
  ctx.fillStyle = attached ? toP.trim : PALETTE.inkFaint
  ctx.font = '900 10.5px ui-monospace, Menlo, monospace'
  ctx.fillText(attached ? 'con_01.md' : 'DROP con_01.md', rx + rw / 2, dropY + 42)
  ctx.font = '800 8.5px ui-monospace, Menlo, monospace'
  ctx.fillText(attached ? 'ATTACHED!' : 'WAITING FOR DROP…', rx + rw / 2, dropY + 60)

  // Restored AI response preview cards inside target chat
  const replyLines = [
    { y: 100, text: 'Context restored' },
    { y: 142, text: chipLabels[0] || 'ShipList auth' },
    { y: 184, text: 'Ready to continue…' },
  ]
  replyLines.forEach((rb, i) => {
    const lit = inject >= 0.58 + i * 0.14
    inkedRect(
      ctx,
      dropX + 10,
      dropY + rb.y,
      dropW - 20,
      30,
      7,
      lit ? PALETTE.oliveSoft : '#E5D8C2',
      lit ? 1.7 : 1.0,
      lit ? PALETTE.olive : 'rgba(35,28,22,0.16)'
    )
    ctx.fillStyle = lit ? PALETTE.olive : PALETTE.inkFaint
    ctx.font = '800 8.8px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'left'
    ctx.fillText(lit ? `✓ ${rb.text.slice(0, 19)}` : rb.text.slice(0, 19), dropX + 18, dropY + rb.y + 18.5)
  })
  ctx.textAlign = 'center'

  // Status badge on right panel
  inkedRect(
    ctx,
    rx + 12,
    ry + 370,
    rw - 24,
    28,
    9,
    isDone ? PALETTE.oliveSoft : isInj ? PALETTE.brassLight : PALETTE.manila,
    2.2,
    isDone ? PALETTE.olive : isInj ? INK : PALETTE.inkFaint
  )
  ctx.fillStyle = isDone ? PALETTE.olive : isInj ? INK : PALETTE.inkSoft
  ctx.font = '900 9.5px ui-monospace, Menlo, monospace'
  ctx.fillText(isDone ? '✓ 200 OK LIVE' : isInj ? 'INJECTING…' : 'READY FOR con_01', rx + rw / 2, ry + 388)

  // Mirrored received chips checklist
  state.chips.forEach((c, idx) => {
    const cy = ry + 408 + idx * 24
    const showIn = c.collected && isDone
    inkedRect(ctx, rx + 12, cy, rw - 24, 20, 6, showIn ? PALETTE.oliveSoft : c.collected ? PALETTE.brassSoft : PALETTE.manila, 1.6)
    ctx.fillStyle = showIn ? PALETTE.olive : c.collected ? PALETTE.bronze : PALETTE.inkFaint
    ctx.font = '800 8.8px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'left'
    const rowTxt = showIn ? `✓ ${c.label}: ${c.detail}` : c.collected ? `→ ${c.label}: ${c.detail}` : `○ ${c.label}: ${c.detail}`
    ctx.fillText(rowTxt.slice(0, 22), rx + 20, cy + 13)
  })
  ctx.textAlign = 'center'

  // External readiness sticker floating above the Target AI panel!
  drawExternalTag(
    rx + rw / 2,
    ry - 24,
    isDone ? '✓ CONTEXT LOADED' : isInj ? 'INJECTING con_01' : 'FRESH WINDOW',
    isDone ? PALETTE.olive : isInj ? PALETTE.brassLight : PALETTE.oliveSoft,
    isDone ? PALETTE.paper : isInj ? INK : PALETTE.olive,
    INK,
    0.025,
    '900 9.5px ui-monospace, Menlo, monospace'
  )
}

function drawTransferFlights(ctx, state) {
  for (const fl of state.transferFlights) {
    const p = Math.min(1, fl.t / fl.dur)
    const ease = 1 - Math.pow(1 - p, 3)
    const cx = fl.x1 + (fl.x2 - fl.x1) * ease
    const arcLift = Math.sin(p * Math.PI) * (fl.kind === 'inject' ? -85 : -55)
    const cy = fl.y1 + (fl.y2 - fl.y1) * ease + arcLift

    ctx.save()
    // Subtle dotted tail
    ctx.strokeStyle = 'rgba(216, 144, 36, 0.55)'
    ctx.lineWidth = 2.4
    ctx.setLineDash([5, 5])
    ctx.beginPath()
    ctx.moveTo(fl.x1, fl.y1)
    ctx.quadraticCurveTo((fl.x1 + fl.x2) / 2, Math.min(fl.y1, fl.y2) - 65, cx, cy)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.translate(cx, cy)
    ctx.scale(1 - p * 0.25, 1 - p * 0.25)
    ctx.font = '900 8.5px ui-monospace, Menlo, monospace'
    const w = Math.max(46, ctx.measureText(fl.label).width + 14)
    inkedRect(ctx, -w / 2, -10, w, 20, 7, fl.color, 2.2)
    ctx.fillStyle = INK
    ctx.textAlign = 'center'
    ctx.fillText(fl.label, 0, 3)
    ctx.restore()
  }
}

function drawScrapperRoute(ctx, state) {
  if (state.mode !== 'scrap' || state.phase === 'win') return
  const sc = state.scrapper
  const pts = [
    { x: 15, y: 290 },
    { x: sc.capsuleOriginX, y: sc.capsuleOriginY - 40 },
  ]
  for (const id of sc.chipOrder) {
    const ch = state.chips.find((c) => c.id === id)
    if (ch) pts.push({ x: ch.x, y: ch.y })
  }
  pts.push({ x: state.target.x, y: state.target.y - 54 })

  ctx.save()
  ctx.strokeStyle = 'rgba(216, 144, 36, 0.48)'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.setLineDash([8, 9])
  ctx.lineDashOffset = -state.time * 38
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i += 1) {
    const prev = pts[i - 1]
    const curr = pts[i]
    const midX = (prev.x + curr.x) / 2
    const midY = Math.min(prev.y, curr.y) - 34
    ctx.quadraticCurveTo(midX, midY, curr.x, curr.y)
  }
  ctx.stroke()
  ctx.setLineDash([])

  // Small numbered pickup dots along the Scrapper's chip queue
  sc.chipOrder.forEach((id, idx) => {
    const ch = state.chips.find((c) => c.id === id)
    if (!ch || ch.collected) return
    ctx.fillStyle = PALETTE.paper
    ctx.strokeStyle = PALETTE.bronze
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(ch.x + 20, ch.y - 20, 9, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.font = '900 9px ui-monospace, Menlo, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(String(idx + 1), ch.x + 20, ch.y - 17)
  })
  ctx.restore()
}

function drawScrapper(ctx, state) {
  if (state.mode !== 'scrap' || !state.scrapper?.active) return
  const sc = state.scrapper

  // Flight breadcrumb trail
  if (sc.trail.length >= 2) {
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (let i = 1; i < sc.trail.length; i += 1) {
      const a = sc.trail[i - 1]
      const b = sc.trail[i]
      const life = Math.max(0, b.life / b.maxLife)
      ctx.strokeStyle = `rgba(216, 144, 36, ${life * 0.42})`
      ctx.lineWidth = 2 + life * 9
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
      ctx.strokeStyle = `rgba(255, 251, 242, ${life * 0.65})`
      ctx.lineWidth = 1 + life * 3
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
    }
    ctx.restore()
  }

  // Tractor / Scan / Injection beam cone
  if (sc.beamActive) {
    const isInject = sc.beamKind === 'inject'
    const tx = sc.beamTargetX
    const ty = sc.beamTargetY
    const halfSpread = isInject ? 32 : sc.beamKind === 'scan' ? 38 : 26
    ctx.save()
    const grad = ctx.createLinearGradient(sc.x, sc.y + 18, tx, ty)
    if (isInject) {
      grad.addColorStop(0, 'rgba(118, 148, 84, 0.56)')
      grad.addColorStop(1, 'rgba(242, 196, 100, 0.14)')
    } else {
      grad.addColorStop(0, 'rgba(242, 196, 100, 0.58)')
      grad.addColorStop(1, 'rgba(216, 144, 36, 0.12)')
    }
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(sc.x - 10, sc.y + 18)
    ctx.lineTo(sc.x + 10, sc.y + 18)
    ctx.lineTo(tx + halfSpread, ty)
    ctx.lineTo(tx - halfSpread, ty)
    ctx.closePath()
    ctx.fill()

    // Animated scan/injection chevron bars inside the cone
    ctx.strokeStyle = isInject ? 'rgba(86, 112, 61, 0.7)' : 'rgba(150, 93, 14, 0.55)'
    ctx.lineWidth = 2.4
    for (let k = 0; k < 3; k += 1) {
      const f = ((state.time * (isInject ? 3.2 : 2.6) + k * 0.33) % 1)
      const dir = isInject ? f : 1 - f
      const by = sc.y + 22 + (ty - (sc.y + 22)) * dir
      const bw = 10 + (halfSpread - 10) * dir
      const bx = sc.x + (tx - sc.x) * dir
      ctx.beginPath()
      ctx.moveTo(bx - bw * 0.7, by)
      ctx.lineTo(bx + bw * 0.7, by)
      ctx.stroke()
    }
    ctx.restore()
  }

  // Scrapper Bot Body
  const bob = Math.sin(sc.hoverPhase) * 2.5
  ctx.save()
  ctx.translate(sc.x, sc.y + bob)
  ctx.rotate(sc.angle)

  // Drop shadow
  ctx.fillStyle = 'rgba(35, 28, 22, 0.18)'
  ctx.beginPath(); ctx.ellipse(4, 36, 26, 7, 0, 0, Math.PI * 2); ctx.fill()

  // Cargo tray pips showing collected chips riding on top!
  sc.cargo.forEach((chip, i) => {
    const ox = (i - (sc.cargo.length - 1) / 2) * 14
    ctx.fillStyle = chip.fill
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(ox, -28, 6.5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  })

  // Twin side rotor booms & fluttering brass blades
  const bladeW = 16 + Math.sin(state.time * 36) * 11
  for (const side of [-1, 1]) {
    ctx.strokeStyle = INK
    ctx.lineWidth = 3.2
    ctx.beginPath()
    ctx.moveTo(side * 22, -6)
    ctx.lineTo(side * 34, -14)
    ctx.stroke()
    // Rotor hub
    ctx.fillStyle = PALETTE.copper
    ctx.beginPath(); ctx.arc(side * 34, -14, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    // Spinning blade disc blur
    ctx.strokeStyle = 'rgba(35, 28, 22, 0.65)'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(side * 34 - bladeW, -18)
    ctx.lineTo(side * 34 + bladeW, -18)
    ctx.stroke()
  }

  // Claw arms (close gently when carrying con_01)
  const clawSpread = sc.carryingCapsule ? 15 : 21
  ctx.strokeStyle = INK
  ctx.lineWidth = 3.4
  ctx.lineCap = 'round'
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(side * 12, 16)
    ctx.lineTo(side * clawSpread, 28)
    ctx.lineTo(side * (clawSpread - 5), 35)
    ctx.stroke()
  }

  // Main chunky brass-and-cream Scrapper chassis
  inkedRect(ctx, -26, -18, 52, 34, 12, PALETTE.brass, 3.2)
  // Top highlight band
  ctx.fillStyle = PALETTE.brassLight
  roundRect(ctx, -21, -14, 42, 10, 5)
  ctx.fill()

  // Espresso visor window + warm amber scanner eye
  inkedRect(ctx, -18, -5, 36, 15, 7, INK, 2)
  const eyeOffset = Math.max(-7, Math.min(7, (sc.beamTargetX - sc.x) * 0.04))
  const isInject = sc.beamKind === 'inject'
  ctx.fillStyle = isInject ? PALETTE.oliveBright : PALETTE.brassLight
  ctx.beginPath()
  ctx.arc(eyeOffset, 2.5, 4.8, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = PALETTE.paper
  ctx.beginPath()
  ctx.arc(eyeOffset - 1.5, 1, 1.7, 0, Math.PI * 2)
  ctx.fill()

  // Tiny stamped label pill under visor
  inkedRect(ctx, -19, 13, 38, 12, 5, PALETTE.paper, 2)
  ctx.fillStyle = isInject ? PALETTE.olive : PALETTE.vermilion
  ctx.font = '900 7px ui-monospace, Menlo, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(isInject ? 'INJECT' : 'SCRAP', 0, 21.5)

  ctx.restore()
}

function drawIntroPlots(ctx, state) {
  if (state.phase !== 'intro_plot' || !state.introPlots?.length) return
  const srcP = AI_PERSONAS[state.sourcePersona || state.level.from] || AI_PERSONAS.claude
  const logoPath = getLogoPath2D(srcP.id)

  for (const pl of state.introPlots) {
    if (pl.landed) continue
    const elapsed = state.introTimer - pl.delay
    if (elapsed <= 0) continue
    const p = Math.min(1, elapsed / pl.dur)
    const ease = 1 - Math.pow(1 - p, 3)
    const midX = (pl.fromX + pl.toX) * 0.5
    const midY = Math.min(pl.fromY, pl.toY) - (pl.kind === 'capsule' ? 92 : 64)
    const omt = 1 - ease
    const cx = omt * omt * pl.fromX + 2 * omt * ease * midX + ease * ease * pl.toX
    const cy = omt * omt * pl.fromY + 2 * omt * ease * midY + ease * ease * pl.toY

    ctx.save()
    // Subtle golden arc guiding the eye from Source Chat straight to its slot!
    ctx.strokeStyle = 'rgba(216, 144, 36, 0.5)'
    ctx.lineWidth = 2.6
    ctx.setLineDash([6, 6])
    ctx.beginPath()
    ctx.moveTo(pl.fromX, pl.fromY)
    ctx.quadraticCurveTo(midX, midY, cx, cy)
    ctx.stroke()
    ctx.setLineDash([])

    ctx.translate(cx, cy)
    const sc = 0.78 + Math.sin(p * Math.PI) * 0.34
    ctx.scale(sc, sc)

    if (pl.kind === 'capsule') {
      // Flying Source AI logo ball!
      ctx.fillStyle = srcP.body
      ctx.strokeStyle = INK
      ctx.lineWidth = 2.8
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
      ctx.fillStyle = srcP.belly
      ctx.beginPath(); ctx.arc(0, 0, 15.5, 0, Math.PI * 2); ctx.fill()
      if (logoPath) {
        ctx.save()
        const ls = 21 / 24
        ctx.scale(ls, ls)
        ctx.translate(-12, -12)
        ctx.fillStyle = srcP.body
        ctx.fill(logoPath)
        ctx.restore()
      }
    } else {
      ctx.font = '900 8.5px ui-monospace, Menlo, monospace'
      const w = Math.max(46, ctx.measureText(pl.label).width + 14)
      inkedRect(ctx, -w / 2, -11, w, 22, 999, pl.color, 2.2)
      ctx.fillStyle = INK
      ctx.textAlign = 'center'
      ctx.fillText(pl.label, 0, 3)
    }
    ctx.restore()
  }
}

export function renderPuzzleGame(ctx, width, height, state) {
  // Fill entire viewport with warm desk tone so letterboxing is seamless on ultra-wide screens
  ctx.fillStyle = PALETTE.desk
  ctx.fillRect(0, 0, width, height)

  const { scale, offsetX, offsetY, yStretch = 1 } = computeViewportTransform(width, height)
  const showPanels = shouldShowDeskPanels(width, height)
  // Visually enlarge interactive gameplay sprites on compact/portrait screens without altering physics.
  // Keep Target AI close to 1.0x since the AI logo character is already large and prominent!
  const spriteBoost = showPanels ? 1 : Math.min(1.26, Math.max(1.06, 0.52 / Math.max(0.28, scale)))
  const targetBoost = showPanels ? 1 : 0.92
  const ropeBoost = showPanels ? 1 : Math.min(1.36, Math.max(1.08, spriteBoost * 1.04))

  ctx.save()
  ctx.translate(offsetX + state.shakeX * scale, offsetY + state.shakeY * scale)
  ctx.scale(scale, scale)

  const withStretchedLayer = (fn) => {
    if (yStretch === 1) {
      fn()
      return
    }
    const cy = WORLD_H * 0.5
    ctx.save()
    ctx.translate(0, cy)
    ctx.scale(1, yStretch)
    ctx.translate(0, -cy)
    fn()
    ctx.restore()
  }

  withStretchedLayer(() => {
    drawDeskAndBox(ctx, state)
  })

  if (showPanels) {
    drawDeskSidePanels(ctx, state)
  }

  withStretchedLayer(() => {
    drawScrapperRoute(ctx, state)
    drawHookRings(ctx, state)
    drawAirCushions(ctx, state)
    drawBumpers(ctx, state)
    drawHazards(ctx, state)
    drawRopesAndStubs(ctx, state, ropeBoost)
  })

  if (yStretch !== 1) {
    // Temporarily project Y coordinates for un-distorted portrait drawing, then restore immediately
    const origChipYs = state.chips.map((c) => c.y)
    state.chips.forEach((c) => { c.y = mapWorldY(c.y, yStretch) })
    const origCapY = state.capsule.y
    state.capsule.y = mapWorldY(state.capsule.y, yStretch)
    const origTgY = state.target.y
    state.target.y = mapWorldY(state.target.y, yStretch)
    const origBugYs = state.bugs.map((b) => b.y)
    state.bugs.forEach((b) => { b.y = mapWorldY(b.y, yStretch) })
    const origBubYs = state.bubbles.map((b) => b.y)
    state.bubbles.forEach((b) => { b.y = mapWorldY(b.y, yStretch) })
    const origHintYs = (state.level.hintLines || []).map((l) => [l.y1, l.y2])
    ;(state.level.hintLines || []).forEach((l) => {
      l.y1 = mapWorldY(l.y1, yStretch)
      l.y2 = mapWorldY(l.y2, yStretch)
    })
    const origPlotYs = (state.introPlots || []).map((pl) => [pl.fromY, pl.toY])
    ;(state.introPlots || []).forEach((pl) => {
      pl.fromY = mapWorldY(pl.fromY, yStretch)
      pl.toY = mapWorldY(pl.toY, yStretch)
    })

    try {
      // Redraw anchor pins crisply un-stretched right on top of the stretched rope ends
      for (const r of state.ropes) {
        if (!r.cut || !r.isAuto) drawPin(ctx, r.ax, mapWorldY(r.ay, yStretch), r.isAuto, ropeBoost)
      }
      drawChips(ctx, state, spriteBoost)
      drawTargetAI(ctx, state, targetBoost)
      drawCapsule(ctx, state, spriteBoost)
      drawIntroPlots(ctx, state)
      drawBubbles(ctx, state)
      drawBugs(ctx, state)
      drawHintLines(ctx, state, ropeBoost)
    } finally {
      state.chips.forEach((c, i) => { c.y = origChipYs[i] })
      state.capsule.y = origCapY
      state.target.y = origTgY
      state.bugs.forEach((b, i) => { b.y = origBugYs[i] })
      state.bubbles.forEach((b, i) => { b.y = origBubYs[i] })
      ;(state.level.hintLines || []).forEach((l, i) => {
        l.y1 = origHintYs[i][0]
        l.y2 = origHintYs[i][1]
      })
      ;(state.introPlots || []).forEach((pl, i) => {
        pl.fromY = origPlotYs[i][0]
        pl.toY = origPlotYs[i][1]
      })
    }

    withStretchedLayer(() => {
      drawScrapper(ctx, state)
      drawParticlesAndPopups(ctx, state)
      drawSwipeTrail(ctx, state)
    })
  } else {
    drawChips(ctx, state, spriteBoost)
    drawTargetAI(ctx, state, targetBoost)
    drawCapsule(ctx, state, spriteBoost)
    drawIntroPlots(ctx, state)
    drawScrapper(ctx, state)
    drawBubbles(ctx, state)
    drawBugs(ctx, state)
    drawHintLines(ctx, state, ropeBoost)
    drawParticlesAndPopups(ctx, state)
    if (showPanels) {
      drawTransferFlights(ctx, state)
    }
    drawSwipeTrail(ctx, state)
  }

  ctx.restore()
}
