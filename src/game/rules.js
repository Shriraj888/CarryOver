export const MAX_PATIENCE = 100

export function getCardTokens(card, mode) {
  if (mode === 'compressed' && card.compressed) {
    return card.compressed.tokens
  }
  return card.tokens
}

export function tokensUsed(cards, selected) {
  return cards.reduce((sum, card) => {
    const mode = selected[card.id]
    if (!mode) return sum
    return sum + getCardTokens(card, mode)
  }, 0)
}

/**
 * Simulates newest-first truncation (mirroring the real formatter limit noted in CROSS_CONTEXT.md).
 * Returns surviving cards, shredded (truncated) cards, and whether truncation happened.
 */
export function applyTruncation(cards, selected, budget) {
  // Pack order follows card order; newest messages are at the end (highest index).
  const packed = cards
    .filter((card) => Boolean(selected[card.id]))
    .map((card) => ({
      card,
      mode: selected[card.id],
      tokens: getCardTokens(card, selected[card.id]),
    }))

  let total = packed.reduce((sum, item) => sum + item.tokens, 0)
  if (total <= budget) {
    return {
      truncated: false,
      totalBefore: total,
      totalAfter: total,
      kept: packed,
      shredded: [],
    }
  }

  const kept = [...packed]
  const shredded = []
  while (kept.length > 0 && total > budget) {
    const removed = kept.pop()
    shredded.unshift(removed)
    total -= removed.tokens
  }

  return {
    truncated: true,
    totalBefore: packed.reduce((sum, item) => sum + item.tokens, 0),
    totalAfter: total,
    kept,
    shredded,
  }
}

export function evaluateShift(shift, allCards, selected) {
  const trunc = applyTruncation(allCards, selected, shift.budget)
  const keptMap = {}
  for (const item of trunc.kept) {
    keptMap[item.card.id] = item.mode
  }

  const staleKept = []
  const missingOrLossy = []
  let fluffTokens = 0

  for (const card of allCards) {
    const originalMode = selected[card.id]
    const keptMode = keptMap[card.id]

    if (originalMode && (card.kind === 'noise' || card.kind === 'stale')) {
      fluffTokens += getCardTokens(card, originalMode)
    }

    if (card.kind === 'stale' && keptMode) {
      staleKept.push(card)
      continue
    }

    if (card.kind === 'essential') {
      const isMissing = !keptMode
      const isLossy =
        keptMode === 'compressed' && Boolean(card.compressed?.losesKeyDetail)
      if (isMissing || isLossy) {
        missingOrLossy.push({ card, isLossy, wasTruncated: Boolean(originalMode && isMissing) })
      }
    }
  }

  // Determine the single punchiest consequence to display in the Bot reaction + ShipList monitor
  if (trunc.truncated && missingOrLossy.some((m) => m.wasTruncated)) {
    const victim = missingOrLossy.find((m) => m.wasTruncated).card
    return {
      ok: false,
      truncated: true,
      shreddedIds: trunc.shredded.map((s) => s.card.id),
      fluffTokens,
      problemCount: staleKept.length + missingOrLossy.length,
      primaryId: 'truncated',
      primaryCardId: victim.id,
      previewState: 'truncated',
      replyText: shift.replies.truncated,
      reasonLabel: `Overflow shredded ${trunc.shredded.length} newest slip${trunc.shredded.length > 1 ? 's' : ''}`,
    }
  }

  if (staleKept.length > 0) {
    const bad = staleKept[0]
    return {
      ok: false,
      truncated: trunc.truncated,
      shreddedIds: trunc.shredded.map((s) => s.card.id),
      fluffTokens,
      problemCount: staleKept.length + missingOrLossy.length,
      primaryId: bad.id,
      primaryCardId: bad.id,
      previewState: bad.previewFail || 'reverted_firebase',
      replyText: shift.replies[bad.id] || 'Reverting to your older plan!',
      reasonLabel: `Old plan packed: ${bad.title}`,
    }
  }

  if (missingOrLossy.length > 0) {
    const first = missingOrLossy[0]
    const lossyPrefix = first.isLossy
      ? `Cut "${first.card.compressed?.cutDetail || 'a key detail'}": `
      : ''
    return {
      ok: false,
      truncated: trunc.truncated,
      shreddedIds: trunc.shredded.map((s) => s.card.id),
      fluffTokens,
      problemCount: missingOrLossy.length,
      primaryId: first.card.id,
      primaryCardId: first.card.id,
      previewState: first.card.previewFail || 'crashed',
      replyText: shift.replies[first.card.id] || 'I need a bit more context.',
      reasonLabel: `${lossyPrefix}${first.isLossy ? 'Lost detail' : 'Missing'}: ${first.card.title}`,
    }
  }

  return {
    ok: true,
    truncated: trunc.truncated,
    shreddedIds: trunc.shredded.map((s) => s.card.id),
    fluffTokens,
    problemCount: 0,
    primaryId: null,
    primaryCardId: null,
    previewState: 'healthy',
    replyText: shift.success,
    reasonLabel: 'Clean handoff!',
  }
}

export function patienceLoss(problemCount, truncated = false) {
  if (problemCount <= 0) return 0
  const base = 18 + Math.min(3, problemCount - 1) * 7
  return Math.min(40, truncated ? base + 8 : base)
}

export function getLoseReason(patience) {
  if (patience <= 0) return 'patience'
  return null
}

/**
 * Returns a plain-English next-step hint for players who feel stuck.
 */
export function getHint(shift, allCards, selected, context = {}) {
  if (shift.mode === 'capture') {
    if (!context.snapshotSaved) {
      return {
        cardId: null,
        text: `Click "Capture whole chat → ${shift.snapshotId}" on the left.`,
      }
    }
    if (context.transferMode === 'briefing' && context.briefingPass < 2) {
      return {
        cardId: null,
        text: 'The 2-pass briefing is still extracting — wait a moment, or switch to Full Markdown.',
      }
    }
    return {
      cardId: null,
      text: 'Pick Full Markdown or 2-Pass Briefing on the right, then click the send/attach button.',
    }
  }

  // 1. Flag any outdated plan currently packed
  const stale = allCards.find((c) => c.kind === 'stale' && selected[c.id])
  if (stale) {
    return {
      cardId: stale.id,
      text: `Remove "${stale.title}" — it’s an old plan and will confuse the AI.`,
    }
  }

  // 2. Flag chatter currently packed
  const noise = allCards.find((c) => c.kind === 'noise' && selected[c.id])
  if (noise) {
    return {
      cardId: noise.id,
      text: `Remove "${noise.title}" — it’s just chatter taking up room.`,
    }
  }

  // 3. Flag a risky shortened card
  const lossy = allCards.find(
    (c) =>
      c.kind === 'essential' &&
      selected[c.id] === 'compressed' &&
      c.compressed?.losesKeyDetail
  )
  if (lossy) {
    return {
      cardId: lossy.id,
      text: `Restore full text on "${lossy.title}" — shortening cut out "${lossy.compressed.cutDetail}".`,
    }
  }

  // 4. Suggest the next missing essential card
  const missing = allCards.find((c) => c.kind === 'essential' && !selected[c.id])
  if (missing) {
    return {
      cardId: missing.id,
      text: `Click "${missing.title}" on the left to add it to your message.`,
    }
  }

  // 5. If over space limit, suggest a safe shorten
  const total = tokensUsed(allCards, selected)
  if (total > shift.budget) {
    const safeTrim = allCards.find(
      (c) =>
        c.kind === 'essential' &&
        selected[c.id] === 'full' &&
        c.compressed &&
        !c.compressed.losesKeyDetail
    )
    if (safeTrim) {
      return {
        cardId: safeTrim.id,
        text: `Over the space limit — click "Shorten" on "${safeTrim.title}" (safe!).`,
      }
    }
  }

  return {
    cardId: null,
    text: 'Looks good — pull Send to hand these slips across.',
  }
}

/**
 * Returns 0..1 warm-to-dusk stress tint based on patience lost.
 */
export function stressTint(patience) {
  return Math.max(0, Math.min(1, 1 - patience / MAX_PATIENCE))
}
