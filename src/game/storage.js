// Safe localStorage persistence for per-level best stars & demo unlock toggle.
const PROGRESS_KEY = 'carryover_cut_progress_v1'

export function loadProgress() {
  try {
    if (typeof window === 'undefined') return { stars: {}, unlockedAll: false }
    const raw = window.localStorage?.getItem(PROGRESS_KEY)
    if (!raw) return { stars: {}, unlockedAll: false }
    const parsed = JSON.parse(raw)
    return {
      stars: parsed && typeof parsed.stars === 'object' && parsed.stars ? parsed.stars : {},
      unlockedAll: Boolean(parsed?.unlockedAll),
    }
  } catch {
    return { stars: {}, unlockedAll: false }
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

export function recordLevelStars(progress, levelId, starsEarned) {
  const prev = Number(progress.stars?.[levelId] || 0)
  const best = Math.max(prev, Math.min(3, Math.max(0, Math.round(starsEarned))))
  const next = {
    ...progress,
    stars: {
      ...progress.stars,
      [levelId]: best,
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
