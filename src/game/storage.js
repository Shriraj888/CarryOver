// Safe localStorage persistence for per-level best stars, scrap completion & demo unlock toggle.
const PROGRESS_KEY = 'carryover_cut_progress_v1'

export function loadProgress() {
  try {
    if (typeof window === 'undefined') {
      return { stars: {}, scrapDone: {}, manualBest: {}, unlockedAll: false }
    }
    const raw = window.localStorage?.getItem(PROGRESS_KEY)
    if (!raw) return { stars: {}, scrapDone: {}, manualBest: {}, unlockedAll: false }
    const parsed = JSON.parse(raw)
    return {
      stars: parsed && typeof parsed.stars === 'object' && parsed.stars ? parsed.stars : {},
      scrapDone: parsed && typeof parsed.scrapDone === 'object' && parsed.scrapDone ? parsed.scrapDone : {},
      manualBest: parsed && typeof parsed.manualBest === 'object' && parsed.manualBest ? parsed.manualBest : {},
      unlockedAll: Boolean(parsed?.unlockedAll),
    }
  } catch {
    return { stars: {}, scrapDone: {}, manualBest: {}, unlockedAll: false }
  }
}

export function saveProgress(progress) {
  try {
    if (typeof window === 'undefined') return
    window.localStorage?.setItem(PROGRESS_KEY, JSON.stringify(progress))
  } catch {
    // ignore storage errors
  }
}

export function recordLevelStars(progress, levelId, starsEarned, manualStats = null) {
  const prev = Number(progress.stars?.[levelId] || 0)
  const best = Math.max(prev, Math.min(3, Math.max(0, Math.round(starsEarned))))
  const nextManual = { ...(progress.manualBest || {}) }
  if (manualStats) {
    nextManual[levelId] = {
      chips: Math.min(3, Math.max(0, Math.round(manualStats.chips ?? starsEarned))),
      cuts: Math.max(0, Math.round(manualStats.cuts ?? 0)),
      time: Math.max(0, Number(manualStats.time ?? 0)),
    }
  }
  const next = {
    ...progress,
    stars: {
      ...progress.stars,
      [levelId]: best,
    },
    manualBest: nextManual,
  }
  saveProgress(next)
  return next
}

export function recordScrapComplete(progress, levelId) {
  const next = {
    ...progress,
    scrapDone: {
      ...(progress.scrapDone || {}),
      [levelId]: true,
    },
  }
  saveProgress(next)
  return next
}

export function countTotalStars(progress, levelCount) {
  let total = 0
  for (let i = 1; i <= levelCount; i += 1) {
    total += Math.min(3, Math.max(0, Number(progress.stars?.[i] || 0)))
  }
  return total
}

export function isLevelUnlocked(progress, levelIndex, levels) {
  if (progress.unlockedAll) return true
  if (levelIndex === 0) return true
  const prevLevel = levels[levelIndex - 1]
  return Boolean(prevLevel && progress.stars?.[prevLevel.id] >= 1)
}
