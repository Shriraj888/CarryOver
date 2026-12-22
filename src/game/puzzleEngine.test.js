import { describe, expect, it } from 'vitest'
import { LEVELS } from './levels.js'
import { FIXED_DT } from './puzzleConstants.js'
import {
  applyAction,
  createPuzzleState,
  cutAtSegment,
  popBubble,
  skipScrapper,
  stepPuzzle,
  triggerAir,
} from './puzzleEngine.js'

function runFrames(state, n) {
  for (let i = 0; i < n; i += 1) {
    stepPuzzle(state, FIXED_DT)
  }
}

describe('CarryOver: Cut the Context physics engine', () => {
  it('keeps Verlet ropes stable with zero NaNs over 1200 idle ticks', () => {
    const s = createPuzzleState(LEVELS[1])
    runFrames(s, 1200)
    expect(Number.isFinite(s.capsule.x)).toBe(true)
    expect(Number.isFinite(s.capsule.y)).toBe(true)
    for (const r of s.ropes) {
      for (const n of r.nodes) {
        expect(Number.isFinite(n.x)).toBe(true)
        expect(Number.isFinite(n.y)).toBe(true)
      }
    }
  })

  it('splits a cut rope into anchorStub and capsuleStub', () => {
    const s = createPuzzleState(LEVELS[0])
    const cut = cutAtSegment(s, 560, 180, 720, 180)
    expect(cut).toEqual(['r1'])
    expect(s.ropes[0].cut).toBe(true)
    expect(s.stubs.length).toBe(2)
    expect(s.cuts).toBe(1)
  })

  it('drops a glitch bug when its infested rope is cut', () => {
    const s = createPuzzleState(LEVELS[6])
    expect(s.bugs[0].state).toBe('climbing')
    cutAtSegment(s, 310, 185, 460, 185)
    expect(s.bugs[0].state).toBe('falling')
  })

  it('captures capsule in bubble, floats upward, and pops cleanly', () => {
    const s = createPuzzleState(LEVELS[4])
    cutAtSegment(s, 340, 165, 480, 165)
    runFrames(s, 50)
    expect(s.capsule.bubbleId).toBe('b1')
    const yAtCapture = s.capsule.y
    runFrames(s, 45)
    expect(s.capsule.y).toBeLessThan(yAtCapture)
    expect(popBubble(s, 'b1')).toBe(true)
    expect(s.capsule.bubbleId).toBe(null)
  })

  it('pushes capsule sideways when tapping an air bellows', () => {
    const s = createPuzzleState(LEVELS[3])
    const x0 = s.capsule.x
    expect(triggerAir(s, 'a1')).toBe(true)
    runFrames(s, 20)
    expect(s.capsule.x).toBeGreaterThan(x0 + 18)
  })

  it('triggers fail when hitting 429 spikes', () => {
    const s = createPuzzleState(LEVELS[4])
    // Release rope first so the Verlet constraint doesn't yank the capsule back
    cutAtSegment(s, 340, 165, 480, 165)
    s.capsule.x = s.hazards[0].x
    s.capsule.y = s.hazards[0].y
    s.capsule.px = s.capsule.x
    s.capsule.py = s.capsule.y
    stepPuzzle(s, FIXED_DT)
    expect(s.phase).toBe('failing')
    expect(s.loseReason).toBe('spike')
  })

  it('tracks scrape -> carry -> inject -> done pipeline stages and collected metadata', () => {
    const s = createPuzzleState(LEVELS[0], { sourcePersona: 'gemini', targetPersona: 'grok' })
    expect(s.sourcePersona).toBe('gemini')
    expect(s.pipelineStage).toBe('scrape')
    expect(s.target.persona).toBe('grok')
    expect(s.scrapeProgress).toBe(0)
    expect(s.transferFlights.length).toBe(1)

    // Complete scrape sweep
    runFrames(s, 65)
    expect(s.pipelineStage).toBe('carry')
    expect(s.scrapeProgress).toBe(1)

    // Cut rope and let capsule collect all 3 chips & inject into Grok
    cutAtSegment(s, 560, 180, 720, 180)
    runFrames(s, 120)
    expect(s.phase).toBe('win')
    expect(s.pipelineStage).toBe('done')
    expect(s.injectProgress).toBe(1)
    expect(s.collectedMeta.length).toBe(3)
  })
})

describe('Level solvability diagnostic (replaying recorded solutions)', () => {
  for (const level of LEVELS) {
    it(`Level ${level.id}: ${level.title} is winnable with chips`, () => {
      const s = createPuzzleState(level)
      const queue = [...level.solution].sort((a, b) => a.t - b.t)
      let nextIdx = 0
      let maxFrames = 60 * 9
      for (let f = 0; f < maxFrames; f += 1) {
        while (nextIdx < queue.length && s.runTime >= queue[nextIdx].t) {
          applyAction(s, queue[nextIdx])
          nextIdx += 1
        }
        stepPuzzle(s, FIXED_DT)
        if (s.phase === 'win' || s.phase === 'lose') break
      }
      console.log(
        `LVL ${level.id} (${level.title}): phase=${s.phase}, chips=${s.chipsCollected}/3, ` +
          `cap=(${Math.round(s.capsule.x)},${Math.round(s.capsule.y)}), ` +
          `target=(${s.target.x},${s.target.y}), reason=${s.loseReason}, t=${s.runTime.toFixed(2)}s`
      )
      expect(s.phase).toBe('win')
      expect(s.chipsCollected).toBe(3)
    })
  }
})

describe('Part 2: Scrap-Based Transfer (automated Scrapper across all levels)', () => {
  for (const level of LEVELS) {
    it(`Level ${level.id}: ${level.title} auto-scrapes, collects 3/3 chips, and injects`, () => {
      const s = createPuzzleState(level, { mode: 'scrap', targetPersona: 'perplexity' })
      expect(s.mode).toBe('scrap')
      expect(s.scrapper.active).toBe(true)
      // Manual cuts should be ignored while the Scrapper is running
      expect(cutAtSegment(s, 0, 0, 1280, 720)).toEqual([])

      runFrames(s, 60 * 7)
      expect(s.phase).toBe('win')
      expect(s.chipsCollected).toBe(3)
      expect(s.pipelineStage).toBe('done')
      expect(s.scrapeProgress).toBe(1)
      expect(s.injectProgress).toBe(1)
      expect(s.collectedMeta.length).toBe(3)
    })
  }

  it('skipScrapper finishes immediately with all 3 chips collected and injected', () => {
    const s = createPuzzleState(LEVELS[4], { mode: 'scrap', targetPersona: 'gemini' })
    skipScrapper(s)
    expect(s.phase).toBe('win')
    expect(s.chipsCollected).toBe(3)
    expect(s.pipelineStage).toBe('done')
    expect(s.injectProgress).toBe(1)
    expect(s.scrapper.stage).toBe('done')
  })

  it('runs intro_scrape -> intro_plot -> play sequence before gameplay starts', () => {
    const s = createPuzzleState(LEVELS[0], {
      mode: 'traditional',
      sourcePersona: 'claude',
      targetPersona: 'chatgpt',
      playIntro: true,
    })
    expect(s.phase).toBe('intro_scrape')
    expect(s.capsulePlotVisible).toBe(false)
    expect(s.chips.every((c) => !c.plotVisible)).toBe(true)

    // Manual cuts are ignored during scrape/plot intro
    expect(cutAtSegment(s, 560, 180, 720, 180)).toEqual([])

    // Complete scrape sweep -> enters plotting phase
    runFrames(s, 50)
    expect(s.phase).toBe('intro_plot')
    expect(s.scrapeProgress).toBe(1)

    // Complete plotting phase -> all pieces visible & gameplay begins
    runFrames(s, 60)
    expect(s.phase).toBe('play')
    expect(s.capsulePlotVisible).toBe(true)
    expect(s.ropeReveal).toBe(1)
    expect(s.chips.every((c) => c.plotVisible)).toBe(true)
  })
})
