import { Lightbulb } from 'lucide-react'

function renderHeadShape(silhouette, fill, soft) {
  switch (silhouette) {
    case 'lantern': // Claude — warm terracotta arched lantern head
      return (
        <>
          <path
            d="M16 42 C16 20, 56 20, 56 42 L56 60 Q56 65 50 65 L22 65 Q16 65 16 60 Z"
            fill={fill}
            stroke="#231C16"
            strokeWidth="2.6"
          />
          <rect x="23" y="34" width="26" height="19" rx="6" fill={soft} stroke="#231C16" strokeWidth="2" />
        </>
      )
    case 'dome': // ChatGPT — olive twin-dial dome head
      return (
        <>
          <circle cx="13" cy="46" r="5" fill="#D89024" stroke="#231C16" strokeWidth="2.2" />
          <circle cx="59" cy="46" r="5" fill="#D89024" stroke="#231C16" strokeWidth="2.2" />
          <rect x="16" y="25" width="40" height="40" rx="16" fill={fill} stroke="#231C16" strokeWidth="2.6" />
          <rect x="23" y="35" width="26" height="18" rx="7" fill={soft} stroke="#231C16" strokeWidth="2" />
        </>
      )
    case 'visor': // Grok — angular charcoal visor head
      return (
        <>
          <polygon
            points="16,32 23,24 49,24 56,32 56,60 49,65 23,65 16,60"
            fill={fill}
            stroke="#231C16"
            strokeWidth="2.6"
          />
          <polygon
            points="22,36 50,36 48,52 24,52"
            fill={soft}
            stroke="#231C16"
            strokeWidth="2"
          />
        </>
      )
    case 'diamond': // Gemini — burnished ochre faceted diamond crest
      return (
        <>
          <polygon
            points="36,8 41,17 36,23 31,17"
            fill="#F0B857"
            stroke="#231C16"
            strokeWidth="2"
          />
          <rect x="15" y="26" width="42" height="39" rx="11" fill={fill} stroke="#231C16" strokeWidth="2.6" />
          <rect x="22" y="35" width="28" height="18" rx="6" fill={soft} stroke="#231C16" strokeWidth="2" />
        </>
      )
    case 'compass': // Perplexity — copper compass head
      return (
        <>
          <rect x="16" y="24" width="40" height="41" rx="10" fill={fill} stroke="#231C16" strokeWidth="2.6" />
          <circle cx="36" cy="44" r="13" fill={soft} stroke="#231C16" strokeWidth="2" />
        </>
      )
    case 'terminal':
    default:
      return (
        <>
          <rect x="15" y="25" width="42" height="40" rx="8" fill={fill} stroke="#231C16" strokeWidth="2.6" />
          <rect x="22" y="33" width="28" height="20" rx="4" fill={soft} stroke="#231C16" strokeWidth="2" />
        </>
      )
  }
}

function renderEyes(mood) {
  if (mood === 'happy') {
    return (
      <>
        <path d="M27 45 Q30.5 40 34 45" stroke="#231C16" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M38 45 Q41.5 40 45 45" stroke="#231C16" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M31 50 Q36 53.5 41 50" stroke="#56703D" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </>
    )
  }
  if (mood === 'shocked') {
    return (
      <>
        <circle cx="30" cy="43" r="3.4" fill="#FFFBF2" stroke="#231C16" strokeWidth="2" />
        <circle cx="42" cy="43" r="3.4" fill="#FFFBF2" stroke="#231C16" strokeWidth="2" />
        <ellipse cx="36" cy="50.5" rx="3.4" ry="2.6" fill="#BF3D26" stroke="#231C16" strokeWidth="1.6" />
      </>
    )
  }
  if (mood === 'dizzy') {
    return (
      <>
        <path d="M27 40 L33 46 M33 40 L27 46" stroke="#BF3D26" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M39 40 L45 46 M45 40 L39 46" stroke="#BF3D26" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M30 50 Q33 48 36 50 T42 50" stroke="#231C16" strokeWidth="2" fill="none" strokeLinecap="round" />
      </>
    )
  }
  if (mood === 'confused' || mood === 'wrongStack' || mood === 'rewinding') {
    return (
      <>
        <circle cx="30" cy="43.5" r="2.7" fill="#231C16" />
        <rect x="39" y="42.2" width="6.5" height="2.6" rx="1.2" fill="#231C16" />
        <path d="M26 38 L33 39.5" stroke="#231C16" strokeWidth="2" strokeLinecap="round" />
        <path d="M39 39.5 L46 37" stroke="#231C16" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 50 L40 49" stroke="#BF3D26" strokeWidth="2.2" strokeLinecap="round" />
      </>
    )
  }
  // Idle / thinking
  return (
    <>
      <circle cx="30" cy="43" r="2.8" fill="#231C16" />
      <circle cx="42" cy="43" r="2.8" fill="#231C16" />
      <path d="M32 49.5 Q36 51.2 40 49.5" stroke="#231C16" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  )
}

export function BotAvatarSvg({ platform, mood = 'idle', size = 72 }) {
  const showAntenna = platform.silhouette !== 'diamond'
  const antennaColor = mood === 'happy' ? '#D89024' : mood === 'shocked' ? '#BF3D26' : '#5A4C3E'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 74"
      fill="none"
      aria-hidden="true"
    >
      {/* Desk shadow */}
      <ellipse cx="36" cy="69" rx="18" ry="3.2" fill="rgba(35,28,22,0.16)" />
      {/* Antenna */}
      {showAntenna && (
        <>
          <line x1="36" y1="24" x2="36" y2="12" stroke="#231C16" strokeWidth="2.6" strokeLinecap="round" />
          <rect
            x="31.5"
            y="8"
            width="9"
            height="6.5"
            rx="2.5"
            fill={antennaColor}
            stroke="#231C16"
            strokeWidth="2"
          />
        </>
      )}
      {renderHeadShape(platform.silhouette, platform.color, platform.soft)}
      {renderEyes(mood)}
      {/* Little paper slot mouth detail */}
      <rect x="28" y="57.5" width="16" height="3.2" rx="1.5" fill="rgba(35,28,22,0.28)" />
    </svg>
  )
}

export default function BotMascot({
  platform,
  mood = 'idle',
  text,
  tone = 'neutral',
  headline,
  patDrop = 0,
  reasonLabel,
  isStreaming = false,
  onAskHint,
}) {
  return (
    <div className="bot-actor">
      <div className={`bot-svg-wrap mood-${mood}`}>
        <BotAvatarSvg platform={platform} mood={mood} />
      </div>

      <div
        className={`bot-speech${tone === 'ok' ? ' is-ok' : tone === 'fail' ? ' is-fail' : tone === 'hint' ? ' is-hint' : ''}`}
        role="status"
        aria-live="polite"
      >
        <div className="bot-speech-head">
          <span>{headline || platform.name}</span>
          {patDrop > 0 && (
            <span className="mono" style={{ color: 'var(--vermilion-deep)' }}>
              -{patDrop}
            </span>
          )}
        </div>
        <p className="bot-speech-text">
          {text}
          {isStreaming && <span className="typing-caret" aria-hidden="true" />}
        </p>
        {reasonLabel && (
          <div className="bot-reason-row">
            <span>{reasonLabel}</span>
            {tone === 'fail' && onAskHint && (
              <button type="button" className="bot-fix-btn" onClick={onAskHint}>
                <Lightbulb size={12} strokeWidth={2.4} aria-hidden="true" />
                Hint
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
