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

    // Shift 3: finish slam + safe trims
    state = reducer(state, { type: 'FINISH_SLAM' })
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
