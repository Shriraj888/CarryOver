import { describe, expect, it } from 'vitest'
import { SHIFTS } from '../data/shifts.js'
import { createInitialState, createReducer } from './reducer.js'

const reducer = createReducer()

function playToShift(index) {
  let state = createInitialState(SHIFTS)
  state = reducer(state, { type: 'JUMP_TO_SHIFT', index })
  state = reducer(state, { type: 'FINISH_SLAM' })
  return state
}

describe('CarryOver reducer (4-shift workbench loop)', () => {
  it('progresses from title -> slam -> play -> full 4-shift victory', () => {
    let state = createInitialState(SHIFTS)
    expect(state.screen).toBe('title')

    state = reducer(state, { type: 'START' })
    expect(state.screen).toBe('slam')
    state = reducer(state, { type: 'FINISH_SLAM' })
    expect(state.screen).toBe('play')
    expect(state.shiftIndex).toBe(0)

    // Shift 1: clean handoff
    for (const id of ['goal', 'stack', 'error', 'tried']) {
      state = reducer(state, { type: 'TOGGLE_CARD', cardId: id })
    }
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(true)
    expect(state.previewState).toBe('healthy')
    state = reducer(state, { type: 'ADVANCE_AFTER_STREAM' })
    expect(state.shiftIndex).toBe(1)

    // Shift 2: finish slam + safe trims
    state = reducer(state, { type: 'FINISH_SLAM' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'goal2' })
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'schema2' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'error2' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'tried2' })
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(true)
    state = reducer(state, { type: 'ADVANCE_AFTER_STREAM' })
    expect(state.shiftIndex).toBe(2)

    // Shift 3: finish slam, remove pre-packed clutter, then safe trims
    state = reducer(state, { type: 'FINISH_SLAM' })
    expect(state.selected.fluff3b).toBe('full')
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'fluff3b' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'goal3' })
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'decision3' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'error3' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'next3' })
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(true)
    state = reducer(state, { type: 'ADVANCE_AFTER_STREAM' })
    expect(state.shiftIndex).toBe(3)

    // Shift 4: Capture -> 2-Pass Briefing -> Ship!
    state = reducer(state, { type: 'FINISH_SLAM' })
    state = reducer(state, { type: 'START_CAPTURE' })
    expect(state.screen).toBe('capturing')
    state = reducer(state, { type: 'FINISH_CAPTURE' })
    expect(state.snapshotSaved).toBe(true)

    state = reducer(state, { type: 'SET_TRANSFER_MODE', mode: 'briefing' })
    expect(state.briefingPass).toBe(1)
    state = reducer(state, { type: 'COMPLETE_BRIEFING_PASS' })
    expect(state.briefingPass).toBe(2)

    state = reducer(state, { type: 'SEND_SNAPSHOT', mode: 'briefing' })
    expect(state.aiStream.ok).toBe(true)
    expect(state.buildPct).toBe(100)
    expect(state.stats.transferMode).toBe('briefing')

    state = reducer(state, { type: 'ADVANCE_AFTER_STREAM' })
    expect(state.screen).toBe('win')
    expect([...state.stats.levelsCleared].sort()).toEqual([1, 2, 3, 4])
  })

  it('pre-packs clutter on Level 3 so the player must remove it before sending', () => {
    let state = playToShift(2)
    expect(state.selected.fluff3b).toBe('full')

    // Packing the right essentials while leaving the clutter in overflows the window
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'goal3' })
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'decision3' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'error3' })
    state = reducer(state, { type: 'TOGGLE_COMPRESS', cardId: 'next3' })
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(false)
    expect(state.aiStream.truncated).toBe(true)

    // Removing the clutter fixes the handoff
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'fluff3b' })
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(true)
  })

  it('locks card edits after a successful handoff and gives an advance hint', () => {
    let state = playToShift(0)
    for (const id of ['goal', 'stack', 'error', 'tried']) {
      state = reducer(state, { type: 'TOGGLE_CARD', cardId: id })
    }
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(true)
    const snapshot = state.selected

    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'goal' })
    expect(state.selected).toEqual(snapshot)
    state = reducer(state, { type: 'CLEAR_PACKED' })
    expect(state.selected).toEqual(snapshot)
    state = reducer(state, { type: 'REQUEST_HINT' })
    expect(state.hint.text).toContain('Next Level')
  })

  it('tracks draft edits so unchanged failed sends can be guarded in the UI', () => {
    let state = playToShift(0)
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'goal' })
    expect(state.selectionDirty).toBe(true)
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(false)
    expect(state.selectionDirty).toBe(false)
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'stack' })
    expect(state.selectionDirty).toBe(true)
  })

  it('updates capture hints with snapshot and transfer state', () => {
    let state = playToShift(3)
    state = reducer(state, { type: 'REQUEST_HINT' })
    expect(state.hint.text).toContain('Capture whole chat')

    // Capture mode ignores card toggles
    state = reducer(state, { type: 'TOGGLE_CARD', cardId: 'c4-1' })
    expect(state.selected).toEqual({})

    state = reducer(state, { type: 'START_CAPTURE' })
    state = reducer(state, { type: 'FINISH_CAPTURE' })
    state = reducer(state, { type: 'REQUEST_HINT' })
    expect(state.hint.text).toContain('Full Markdown')

    state = reducer(state, { type: 'SET_TRANSFER_MODE', mode: 'briefing' })
    state = reducer(state, { type: 'REQUEST_HINT' })
    expect(state.hint.text).toContain('still extracting')

    state = reducer(state, { type: 'COMPLETE_BRIEFING_PASS' })
    state = reducer(state, { type: 'REQUEST_HINT' })
    expect(state.hint.text).not.toContain('still extracting')
    expect(state.hint.text).toContain('Full Markdown')
  })

  it('keeps briefing progress when toggling transfer formats', () => {
    let state = playToShift(3)
    state = reducer(state, { type: 'START_CAPTURE' })
    state = reducer(state, { type: 'FINISH_CAPTURE' })
    state = reducer(state, { type: 'SET_TRANSFER_MODE', mode: 'briefing' })
    expect(state.briefingPass).toBe(1)
    // Re-selecting Briefing must not restart the extraction
    state = reducer(state, { type: 'COMPLETE_BRIEFING_PASS' })
    expect(state.briefingPass).toBe(2)
    state = reducer(state, { type: 'SET_TRANSFER_MODE', mode: 'markdown' })
    expect(state.briefingPass).toBe(2)
    state = reducer(state, { type: 'SET_TRANSFER_MODE', mode: 'briefing' })
    expect(state.briefingPass).toBe(2)
  })

  it('marks only Level 4 as cleared after a direct one-click demo run', () => {
    let state = playToShift(3)
    state = reducer(state, { type: 'START_CAPTURE' })
    state = reducer(state, { type: 'FINISH_CAPTURE' })
    state = reducer(state, { type: 'SEND_SNAPSHOT', mode: 'markdown' })
    state = reducer(state, { type: 'ADVANCE_AFTER_STREAM' })
    expect(state.screen).toBe('win')
    expect(state.stats.levelsCleared).toEqual([4])
  })

  it('spawns timed flood clutter cards during Shift 3', () => {
    let state = playToShift(2)
    const initialCount = state.activeCards.length
    state = reducer(state, { type: 'TICK', deltaSeconds: 7 })
    expect(state.activeCards.length).toBe(initialCount + 1)
    expect(state.floodSpawned).toBe(1)
  })

  it('allows forcing an over-budget send and triggers the Truncation Guillotine', () => {
    let state = playToShift(0)
    for (const card of SHIFTS[0].cards) {
      state = reducer(state, { type: 'SET_CARD_PACKED', cardId: card.id, packed: true })
    }
    state = reducer(state, { type: 'SEND_MANUAL' })
    expect(state.aiStream.ok).toBe(false)
    expect(state.aiStream.truncated).toBe(true)
    expect(state.shreddedIds.length).toBeGreaterThan(0)
    expect(state.stats.truncations).toBe(1)
  })

  it('supports Shift 4 Full Markdown transfer and Retry Shift after losing', () => {
    let state = playToShift(3)
    state = reducer(state, { type: 'START_CAPTURE' })
    state = reducer(state, { type: 'FINISH_CAPTURE' })
    state = reducer(state, { type: 'SEND_SNAPSHOT', mode: 'markdown' })
    expect(state.aiStream.ok).toBe(true)
    expect(state.stats.transferMode).toBe('markdown')
    expect(state.stats.skippedManual).toBe(true)

    // Never loses to time no matter how long the player reads
    let patient = playToShift(0)
    patient = reducer(patient, { type: 'TICK', deltaSeconds: 600 })
    expect(patient.screen).toBe('play')
    expect(patient.loseReason).toBeNull()

    // Losing by patience depletion and retrying restores the shift
    for (let i = 0; i < 4; i += 1) {
      patient = reducer(patient, { type: 'CLEAR_PACKED' })
      patient = reducer(patient, { type: 'SET_CARD_PACKED', cardId: 'oldidea', packed: true })
      patient = reducer(patient, { type: 'SEND_MANUAL' })
      if (patient.loseReason) break
    }
    expect(patient.loseReason).toBe('patience')
    patient = reducer(patient, { type: 'ADVANCE_AFTER_STREAM' })
    expect(patient.screen).toBe('lose')
    patient = reducer(patient, { type: 'RETRY_SHIFT' })
    expect(patient.screen).toBe('slam')
    expect(patient.patience).toBe(100)
  })
})
