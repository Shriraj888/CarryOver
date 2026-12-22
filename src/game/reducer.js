import {
  MAX_PATIENCE,
  evaluateShift,
  getHint,
  getLoseReason,
  patienceLoss,
} from './rules.js'

function initialStats() {
  return {
    manualSeconds: 0,
    manualSends: 0,
    failedSends: 0,
    fluffTokensWasted: 0,
    truncations: 0,
    cardsTouched: 0,
    captureSeconds: 0,
    transferMode: null, // 'markdown' | 'briefing'
    skippedManual: false,
    levelsCleared: [],
  }
}

export function createInitialState(shifts) {
  return {
    shifts,
    screen: 'title', // 'title' | 'slam' | 'play' | 'capturing' | 'win' | 'lose'
    shiftIndex: 0,
    activeCards: [], // base cards + any flood cards spawned so far
    floodSpawned: 0,
    selected: {}, // cardId -> 'full' | 'compressed'
    selectionDirty: false, // true after the player edits the draft since last send
    shreddedIds: [], // cards sliced by Truncation Guillotine on last send
    shiftElapsedSec: 0,
    patience: MAX_PATIENCE,
    buildPct: 18,
    previewState: 'building', // 'building' | 'healthy' | 'no_goal' | 'wrong_stack' | 'crashed' | 'restarted_loop' | 'reverted_firebase' | 'truncated'
    aiStream: null, // { ok, text, reasonLabel, truncated, platformId, isSuccess }
    snapshotSaved: false,
    transferMode: 'markdown', // 'markdown' | 'briefing'
    briefingPass: 0, // 0 = idle, 1 = pass 1, 2 = pass 2 ready
    captureStartedAtSec: null,
    loseReason: null,
    hint: null, // { cardId, text }
    stats: initialStats(),
    eventSeq: 0,
    lastEvent: null, // { seq, type, text, tone }
  }
}

function enterShift(state, index) {
  const shift = state.shifts[index]

  return {
    ...state,
    screen: 'slam',
    shiftIndex: index,
    activeCards: [...shift.cards],
    floodSpawned: 0,
    selected: { ...(shift.prePacked || {}) },
    selectionDirty: false,
    shreddedIds: [],
    shiftElapsedSec: 0,
    buildPct: index === 0 ? 18 : state.shifts[index - 1].targetBuildPct,
    previewState: 'building',
    aiStream: null,
    snapshotSaved: false,
    transferMode: 'markdown',
    briefingPass: 0,
    captureStartedAtSec: null,
    loseReason: null,
    hint: null,
    lastEvent: {
      seq: state.eventSeq + 1,
      type: 'shift',
      text: `Shift ${shift.id}: ${shift.title}`,
      tone: 'neutral',
    },
    eventSeq: state.eventSeq + 1,
  }
}

export function createReducer() {
  return function gameReducer(state, action) {
    const shift = state.shifts[state.shiftIndex]

    switch (action.type) {
      case 'START':
        return {
          ...enterShift(
            { ...createInitialState(state.shifts), stats: initialStats() },
            0
          ),
        }

      case 'JUMP_TO_SHIFT': {
        const idx = Math.max(0, Math.min(state.shifts.length - 1, action.index ?? 0))
        const fresh = createInitialState(state.shifts)
        // Mark manual stats as skipped if jumping straight to Shift 4
        fresh.stats.skippedManual = idx === state.shifts.length - 1
        return enterShift(fresh, idx)
      }

      case 'FINISH_SLAM':
        if (state.screen !== 'slam') return state
        return {
          ...state,
          screen: 'play',
          previewState: 'crashed',
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'slam',
            text: 'RATE LIMIT HIT!',
            tone: 'danger',
          },
          eventSeq: state.eventSeq + 1,
        }

      case 'TOGGLE_CARD': {
        if (
          state.screen !== 'play' ||
          shift.mode !== 'manual' ||
          state.aiStream?.ok ||
          state.loseReason
        ) {
          return state
        }
        const nextSelected = { ...state.selected }
        if (nextSelected[action.cardId]) {
          delete nextSelected[action.cardId]
        } else {
          nextSelected[action.cardId] = 'full'
        }
        return {
          ...state,
          selected: nextSelected,
          selectionDirty: true,
          shreddedIds: [],
          hint: null,
          stats:
            shift.mode === 'manual'
              ? { ...state.stats, cardsTouched: state.stats.cardsTouched + 1 }
              : state.stats,
        }
      }

      case 'SET_CARD_PACKED': {
        if (
          state.screen !== 'play' ||
          shift.mode !== 'manual' ||
          state.aiStream?.ok ||
          state.loseReason
        ) {
          return state
        }
        const nextSelected = { ...state.selected }
        if (action.packed) {
          if (!nextSelected[action.cardId]) {
            nextSelected[action.cardId] = 'full'
          }
        } else {
          delete nextSelected[action.cardId]
        }
        return {
          ...state,
          selected: nextSelected,
          selectionDirty: true,
          shreddedIds: [],
          hint: null,
          stats:
            shift.mode === 'manual'
              ? { ...state.stats, cardsTouched: state.stats.cardsTouched + 1 }
              : state.stats,
        }
      }

      case 'TOGGLE_COMPRESS': {
        if (
          state.screen !== 'play' ||
          shift.mode !== 'manual' ||
          !shift.allowTrim ||
          state.aiStream?.ok ||
          state.loseReason
        ) {
          return state
        }
        const card = state.activeCards.find((c) => c.id === action.cardId)
        if (!card || !card.compressed) return state
        const nextSelected = { ...state.selected }
        nextSelected[action.cardId] =
          nextSelected[action.cardId] === 'compressed' ? 'full' : 'compressed'
        return {
          ...state,
          selected: nextSelected,
          selectionDirty: true,
          shreddedIds: [],
          hint: null,
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'trim',
            text:
              nextSelected[action.cardId] === 'compressed'
                ? 'Shortened message'
                : 'Restored full message',
            tone: 'warn',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'REQUEST_HINT': {
        if (state.screen !== 'play') return state
        if (state.aiStream?.ok) {
          const isLast = state.shiftIndex >= state.shifts.length - 1
          return {
            ...state,
            hint: {
              cardId: null,
              text: isLast
                ? 'Handoff complete! Click "See Summary" to finish.'
                : 'Handoff complete! Click "Next Level" to continue.',
            },
          }
        }
        if (state.loseReason) {
          return {
            ...state,
            hint: {
              cardId: null,
              text: 'Out of patience — click "See result →" to continue.',
            },
          }
        }
        const hint = getHint(shift, state.activeCards, state.selected, {
          snapshotSaved: state.snapshotSaved,
          transferMode: state.transferMode,
          briefingPass: state.briefingPass,
        })
        return { ...state, hint }
      }

      case 'CLEAR_PACKED':
        if (
          state.screen !== 'play' ||
          shift.mode !== 'manual' ||
          state.aiStream?.ok ||
          state.loseReason
        ) {
          return state
        }
        return {
          ...state,
          selected: {},
          selectionDirty: true,
          shreddedIds: [],
          hint: null,
        }

      case 'TICK': {
        if (state.screen !== 'play') return state
        const dt = action.deltaSeconds ?? 1
        const nextElapsed = state.shiftElapsedSec + dt

        // Spawn timed flood cards in Shift 3 (only if player hasn't already won the shift)
        let nextActiveCards = state.activeCards
        let nextFloodSpawned = state.floodSpawned
        let nextEvent = state.lastEvent
        let nextEventSeq = state.eventSeq

        if (
          shift.floodCards &&
          (!state.aiStream || !state.aiStream.ok) &&
          state.floodSpawned < shift.floodCards.length
        ) {
          const nextFlood = shift.floodCards[state.floodSpawned]
          if (nextElapsed >= nextFlood.delaySec) {
            nextActiveCards = [...state.activeCards, nextFlood]
            nextFloodSpawned += 1
            nextEventSeq += 1
            nextEvent = {
              seq: nextEventSeq,
              type: 'flood',
              text: `New clutter: ${nextFlood.title}`,
              tone: 'warn',
            }
          }
        }

        const nextStats =
          shift.mode === 'manual' && (!state.aiStream || !state.aiStream.ok)
            ? { ...state.stats, manualSeconds: state.stats.manualSeconds + dt }
            : state.stats

        return {
          ...state,
          shiftElapsedSec: nextElapsed,
          activeCards: nextActiveCards,
          floodSpawned: nextFloodSpawned,
          stats: nextStats,
          lastEvent: nextEvent,
          eventSeq: nextEventSeq,
        }
      }

      case 'SEND_MANUAL': {
        if (state.screen !== 'play' || shift.mode !== 'manual') return state
        const count = Object.keys(state.selected).length
        if (count === 0) return state

        const result = evaluateShift(shift, state.activeCards, state.selected)
        const patDrop = result.ok
          ? 0
          : patienceLoss(result.problemCount, result.truncated)
        const nextPatience = Math.max(0, state.patience - patDrop)
        const loseReason = getLoseReason(nextPatience)

        const nextStats = {
          ...state.stats,
          manualSends: state.stats.manualSends + 1,
          failedSends: result.ok
            ? state.stats.failedSends
            : state.stats.failedSends + 1,
          fluffTokensWasted: state.stats.fluffTokensWasted + result.fluffTokens,
          truncations: result.truncated
            ? state.stats.truncations + 1
            : state.stats.truncations,
        }

        return {
          ...state,
          patience: nextPatience,
          selectionDirty: false,
          buildPct: result.ok ? shift.targetBuildPct : Math.max(12, state.buildPct - (result.previewState === 'reverted_firebase' ? 12 : 4)),
          previewState: result.previewState,
          shreddedIds: result.shreddedIds,
          hint: null,
          aiStream: {
            ok: result.ok,
            isSuccess: result.ok,
            text: result.replyText,
            reasonLabel: result.reasonLabel,
            truncated: result.truncated,
            platformId: shift.targetPlatform,
            patDrop,
          },
          stats: nextStats,
          loseReason,
          lastEvent: {
            seq: state.eventSeq + 1,
            type: result.ok ? 'success' : result.truncated ? 'guillotine' : 'fail',
            text: result.ok
              ? 'Handoff clean!'
              : result.truncated
                ? `TRUNCATED! -${patDrop} patience`
                : `${result.reasonLabel} · -${patDrop}`,
            tone: result.ok ? 'ok' : 'danger',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'START_CAPTURE': {
        if (
          state.screen !== 'play' ||
          shift.mode !== 'capture' ||
          state.aiStream?.ok
        ) {
          return state
        }
        return {
          ...state,
          screen: 'capturing',
          captureStartedAtSec: state.shiftElapsedSec,
          hint: null,
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'capture',
            text: 'Scanning conversation...',
            tone: 'ok',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'FINISH_CAPTURE': {
        if (state.screen !== 'capturing') return state
        return {
          ...state,
          screen: 'play',
          snapshotSaved: true,
          briefingPass: 0,
          hint: null,
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'saved',
            text: `Saved ${shift.snapshotId} in browser`,
            tone: 'ok',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'SET_TRANSFER_MODE': {
        if (
          !state.snapshotSaved ||
          shift.mode !== 'capture' ||
          state.aiStream?.ok
        ) {
          return state
        }
        return {
          ...state,
          transferMode: action.mode === 'briefing' ? 'briefing' : 'markdown',
          // Keep extraction progress when toggling formats so it never restarts
          briefingPass:
            action.mode === 'briefing'
              ? state.briefingPass || 1
              : state.briefingPass,
          hint: null,
        }
      }

      case 'COMPLETE_BRIEFING_PASS': {
        if (state.transferMode !== 'briefing') return state
        return {
          ...state,
          briefingPass: 2,
          hint: null,
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'briefing',
            text: '2-pass structured briefing ready',
            tone: 'ok',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'SEND_SNAPSHOT': {
        if (
          state.screen !== 'play' ||
          shift.mode !== 'capture' ||
          !state.snapshotSaved
        ) {
          return state
        }
        const mode = action.mode || state.transferMode
        const replyText =
          mode === 'briefing'
            ? shift.replies.briefingSuccess
            : shift.replies.markdownSuccess
        const captureSec = Math.max(
          1,
          Math.round(state.shiftElapsedSec - (state.captureStartedAtSec ?? state.shiftElapsedSec) + 1)
        )

        return {
          ...state,
          buildPct: 100,
          previewState: 'healthy',
          transferMode: mode,
          hint: null,
          aiStream: {
            ok: true,
            isSuccess: true,
            text: replyText,
            reasonLabel:
              mode === 'briefing'
                ? 'Transferred 2-pass briefing (no full transcript)'
                : `Transferred ${shift.snapshotId}.md (full transcript)`,
            truncated: false,
            platformId: shift.targetPlatform,
            patDrop: 0,
          },
          stats: {
            ...state.stats,
            captureSeconds: captureSec,
            transferMode: mode,
          },
          lastEvent: {
            seq: state.eventSeq + 1,
            type: 'victory_transfer',
            text: 'SHIPPED LIVE · 1-click handoff!',
            tone: 'ok',
          },
          eventSeq: state.eventSeq + 1,
        }
      }

      case 'ADVANCE_AFTER_STREAM': {
        if (state.loseReason) {
          return { ...state, screen: 'lose' }
        }
        if (!state.aiStream?.ok) return state
        const cleared = state.stats.levelsCleared.includes(shift.id)
          ? state.stats.levelsCleared
          : [...state.stats.levelsCleared, shift.id]
        const nextStats = { ...state.stats, levelsCleared: cleared }
        const nextIndex = state.shiftIndex + 1
        if (nextIndex >= state.shifts.length) {
          return { ...state, stats: nextStats, screen: 'win' }
        }
        return enterShift({ ...state, stats: nextStats }, nextIndex)
      }

      case 'SHOW_LOSE':
        return { ...state, screen: 'lose' }

      case 'RESTART':
        return createInitialState(state.shifts)

      case 'RETRY_SHIFT':
        return enterShift(
          {
            ...state,
            patience: MAX_PATIENCE,
          },
          state.shiftIndex
        )

      default:
        return state
    }
  }
}
