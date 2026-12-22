import { forwardRef, useImperativeHandle, useRef } from 'react'

const FlightLayer = forwardRef(function FlightLayer(_, ref) {
  const layerRef = useRef(null)

  const spawn = (className, text, style = {}) => {
    const host = layerRef.current
    if (!host) return null
    const el = document.createElement('div')
    el.className = className
    if (text) el.textContent = text
    Object.assign(el.style, style)
    host.appendChild(el)
    return el
  }

  useImperativeHandle(ref, () => ({
    flySlip(fromRect, toRect, label, reverse = false) {
      if (!fromRect || !toRect) return
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduced) return

      const el = spawn('flying-slip', label)
      if (!el) return

      const sx = fromRect.left + fromRect.width / 2 - 54
      const sy = fromRect.top + fromRect.height / 2 - 16
      const ex = toRect.left + toRect.width / 2 - 54
      const ey = toRect.top + toRect.height / 2 - 16
      const midX = (sx + ex) / 2
      const midY = Math.min(sy, ey) - (reverse ? 38 : 68)

      const anim = el.animate(
        [
          { transform: `translate(${sx}px, ${sy}px) rotate(${reverse ? 4 : -5}deg) scale(1)`, opacity: 0.96 },
          { transform: `translate(${midX}px, ${midY}px) rotate(${reverse ? -6 : 7}deg) scale(1.06)`, opacity: 1, offset: 0.48 },
          { transform: `translate(${ex}px, ${ey}px) rotate(0deg) scale(0.76)`, opacity: 0.1 },
        ],
        { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      )
      anim.onfinish = () => el.remove()
    },

    flyCaptureAll(sourceRects, targetRect) {
      if (!sourceRects?.length || !targetRect) return
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduced) return

      sourceRects.forEach((item, i) => {
        const el = spawn('flying-slip', item.label)
        if (!el) return
        const sx = item.rect.left + item.rect.width / 2 - 50
        const sy = item.rect.top + item.rect.height / 2 - 14
        const ex = targetRect.left + targetRect.width / 2 - 42
        const ey = targetRect.top + targetRect.height / 2 - 14
        const anim = el.animate(
          [
            { transform: `translate(${sx}px, ${sy}px) scale(1)`, opacity: 0.95 },
            { transform: `translate(${(sx + ex) / 2}px, ${Math.min(sy, ey) - 45}px) scale(0.85) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 1, offset: 0.5 },
            { transform: `translate(${ex}px, ${ey}px) scale(0.35)`, opacity: 0 },
          ],
          {
            duration: 500,
            delay: i * 42,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards',
          }
        )
        anim.onfinish = () => el.remove()
      })
    },

    ejectScrap(fromRect, phrase) {
      if (!fromRect || !phrase) return
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduced) return

      const el = spawn('flying-slip is-scrap', phrase)
      if (!el) return
      const sx = fromRect.left + fromRect.width * 0.45
      const sy = fromRect.top + fromRect.height * 0.55
      const anim = el.animate(
        [
          { transform: `translate(${sx}px, ${sy}px) rotate(0deg) scale(1)`, opacity: 1 },
          { transform: `translate(${sx + 48}px, ${sy - 32}px) rotate(14deg) scale(1.05)`, opacity: 1, offset: 0.35 },
          { transform: `translate(${sx + 92}px, ${sy + 72}px) rotate(42deg) scale(0.75)`, opacity: 0 },
        ],
        { duration: 760, easing: 'cubic-bezier(0.25, 0.7, 0.4, 1)' }
      )
      anim.onfinish = () => el.remove()
    },

    burstShredStrips(caseRect) {
      if (!caseRect) return
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (reduced) return

      const cx = caseRect.left + caseRect.width / 2
      const cy = caseRect.bottom - 14
      for (let i = 0; i < 14; i += 1) {
        const el = spawn('flying-slip is-strip', '', {
          background: i % 3 === 0 ? '#F7DFD9' : '#FFFBF2',
        })
        if (!el) continue
        const dx = (Math.random() - 0.5) * 190
        const dy = 60 + Math.random() * 110
        const rot = (Math.random() - 0.5) * 320
        const anim = el.animate(
          [
            { transform: `translate(${cx}px, ${cy}px) rotate(0deg)`, opacity: 1 },
            { transform: `translate(${cx + dx}px, ${cy + dy}px) rotate(${rot}deg)`, opacity: 0 },
          ],
          { duration: 750 + Math.random() * 250, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
        )
        anim.onfinish = () => el.remove()
      }
    },
  }))

  return <div ref={layerRef} className="flight-layer" aria-hidden="true" />
})

export default FlightLayer
