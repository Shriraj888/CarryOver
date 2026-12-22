import {
  ArrowRight,
  Bug,
  Database,
  History,
  Layers,
  Lock,
  MessageSquare,
  RotateCcw,
  Target,
} from 'lucide-react'

export function SlipIcon({ name, size = 17, strokeWidth = 2.2 }) {
  switch (name) {
    case 'target':
      return <Target size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'layers':
      return <Layers size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'bug':
      return <Bug size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'rotate':
      return <RotateCcw size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'lock':
      return <Lock size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'database':
      return <Database size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'arrow':
      return <ArrowRight size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'history':
      return <History size={size} strokeWidth={strokeWidth} aria-hidden="true" />
    case 'chat':
    default:
      return <MessageSquare size={size} strokeWidth={strokeWidth} aria-hidden="true" />
  }
}

export function CarryOverMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="9"
        width="14"
        height="19"
        rx="3"
        fill="#F4E9D6"
        stroke="#231C16"
        strokeWidth="2.4"
      />
      <rect
        x="19"
        y="9"
        width="14"
        height="19"
        rx="3"
        fill="#D89024"
        stroke="#231C16"
        strokeWidth="2.4"
      />
      <path
        d="M11 16 C 15 9.5, 21 9.5, 25 16"
        stroke="#231C16"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M22.2 12.8 L25.5 16.5 L21 17.5"
        stroke="#231C16"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
