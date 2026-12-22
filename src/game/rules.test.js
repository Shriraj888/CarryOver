import { describe, expect, it } from 'vitest'
import { SHIFTS } from '../data/shifts.js'
import {
  applyTruncation,
  evaluateShift,
  getHint,
  getLoseReason,
  stressTint,
  tokensUsed,
} from './rules.js'

function bestEssentialSelection(shift) {
  const sel = {}
  for (const card of shift.cards) {
    if (card.kind !== 'essential') continue
    if (card.compressed && !card.compressed.losesKeyDetail) {
      sel[card.id] = 'compressed'
    } else {
      sel[card.id] = 'full'
    }
  }
  return sel
}

describe('CarryOver rules and shift balance', () => {
  it('makes every manual shift winnable within budget using essentials + safe trims', () => {
    const manualShifts = SHIFTS.filter((s) => s.mode === 'manual')
    for (const shift of manualShifts) {
      const sel = bestEssentialSelection(shift)
      expect(tokensUsed(shift.cards, sel)).toBeLessThanOrEqual(shift.budget)
      const result = evaluateShift(shift, shift.cards, sel)
      expect(result.ok).toBe(true)
      expect(result.truncated).toBe(false)
      expect(result.previewState).toBe('healthy')
    }
  })

  it('forces smart curation (all cards at full exceeds budget; Shift 2 & 3 full essentials exceed budget)', () => {
    for (const shift of SHIFTS.filter((s) => s.mode === 'manual')) {
      const all = Object.fromEntries(shift.cards.map((c) => [c.id, 'full']))
      expect(tokensUsed(shift.cards, all)).toBeGreaterThan(shift.budget)
    }
    for (const idx of [1, 2]) {
      const shift = SHIFTS[idx]
      const essentialsFull = Object.fromEntries(
        shift.cards.filter((c) => c.kind === 'essential').map((c) => [c.id, 'full'])
      )
      expect(tokensUsed(shift.cards, essentialsFull)).toBeGreaterThan(shift.budget)
    }
  })

  it('triggers newest-first Truncation Guillotine when overfilling the token window', () => {
    const shift1 = SHIFTS[0]
    const packedAll = Object.fromEntries(shift1.cards.map((c) => [c.id, 'full']))
    const trunc = applyTruncation(shift1.cards, packedAll, shift1.budget)
    expect(trunc.truncated).toBe(true)
    expect(trunc.shredded.length).toBeGreaterThan(0)
    expect(trunc.totalAfter).toBeLessThanOrEqual(shift1.budget)
    // Last card in list should be first to get cut
    expect(trunc.shredded[trunc.shredded.length - 1].card.id).toBe(
      shift1.cards[shift1.cards.length - 1].id
    )
  })

  it('flags lossy manual trim on Shift 2 schema card', () => {
    const shift2 = SHIFTS[1]
    const sel = bestEssentialSelection(shift2)
    sel.schema2 = 'compressed'
    const result = evaluateShift(shift2, shift2.cards, sel)
    expect(result.ok).toBe(false)
    expect(result.primaryId).toBe('schema2')
    expect(result.reasonLabel).toContain('role_id FK')
  })

  it('prioritizes outdated stale plan and returns matching App Preview failure state', () => {
    const shift1 = SHIFTS[0]
    const sel = {
      goal: 'full',
      stack: 'full',
      error: 'full',
      oldidea: 'full',
    }
    const result = evaluateShift(shift1, shift1.cards, sel)
    expect(result.ok).toBe(false)
    expect(result.primaryId).toBe('oldidea')
    expect(result.previewState).toBe('reverted_firebase')
  })

  it('computes warm dusk stress tint from remaining patience', () => {
    expect(stressTint(100)).toBe(0)
    expect(stressTint(50)).toBe(0.5)
    expect(stressTint(0)).toBe(1)
    expect(stressTint(-20)).toBe(1)
  })

  it('ends the run only when patience reaches zero', () => {
    expect(getLoseReason(50)).toBeNull()
    expect(getLoseReason(1)).toBeNull()
    expect(getLoseReason(0)).toBe('patience')
  })

  it('gives clear step-by-step hints for stuck players', () => {
    const shift2 = SHIFTS[1]
    // Empty -> points to first essential card
    expect(getHint(shift2, shift2.cards, {}).cardId).toBe('goal2')
    // Packed old plan -> flags stale card first
    expect(getHint(shift2, shift2.cards, { oldjwt: 'full' }).cardId).toBe('oldjwt')
    // Packed lossy shorten -> tells player to restore full text
    expect(getHint(shift2, shift2.cards, { schema2: 'compressed' }).text).toContain('role_id FK')
    // All full essentials packed (over budget) -> suggests safe shorten
    const allFull = { goal2: 'full', schema2: 'full', error2: 'full', tried2: 'full' }
    expect(getHint(shift2, shift2.cards, allFull).text).toContain('Shorten')
  })
})
