import { AI_LOGO_PATHS } from '../game/puzzleConstants.js'

// Official-silhouette 24x24 AI platform logo SVGs (referenced from E:\Cross-Context\popup\popup.js).
export default function AiLogo({ id, size = 24, color = '#231C16' }) {
  const path = AI_LOGO_PATHS[id]
  if (!path) return null
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <path d={path} />
    </svg>
  )
}
