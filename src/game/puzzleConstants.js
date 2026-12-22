// CarryOver: Cut the Context — logical dimensions, Verlet constants & warm kraft palette
// STRICT PALETTE RULE (matching tokens.css): Zero blue, purple, violet, cyan, or teal.

export const WORLD_W = 1280
export const WORLD_H = 720

// Centered corrugated cardboard box playfield inside the drafting desk frame
export const BOX = {
  x: 140,
  y: 28,
  w: 1000,
  h: 664,
  r: 22,
}

// Fixed-timestep physics (sub-stepped Verlet + multi-iteration PBD distance constraints)
export const FIXED_DT = 1 / 60
export const MAX_FRAME_DT = 0.05
export const SUBSTEPS = 2
export const SOLVER_ITERS = 16

export const GRAVITY = 1120
export const AIR_DRAG = 0.9992 // gentle damping so pendulum arcs stay lively
export const ROPE_NODE_DAMP = 0.996
export const ROPE_SEG_TARGET = 28 // px between Verlet nodes
export const ROPE_MIN_NODES = 5
export const ROPE_MAX_NODES = 16
export const MAX_CAPSULE_SPEED = 1040

export const CAPSULE_RADIUS = 24
export const CHIP_RADIUS = 20
export const CHIP_COLLECT_DIST = 44 // generous feel-good collection radius

export const HOOK_DEFAULT_RING = 82
export const BUBBLE_DEFAULT_RADIUS = 44
export const BUBBLE_BUOYANCY = -350 // upward net accel when floating
export const BUBBLE_DRAG = 0.986

export const AIR_RANGE = 275
export const AIR_HALF_ANGLE = 0.52 // ~30 deg cone half-angle
export const AIR_FORCE = 2250
export const AIR_PUFF_SEC = 0.32

export const BUMPER_RESTITUTION = 1.05
export const TARGET_DETECT_RADIUS = 170
export const TARGET_CATCH_RADIUS = 52
export const HAZARD_HIT_SCALE = 0.76 // forgiving inner hitbox for thrilling near-misses

export const FAIL_DELAY_SEC = 0.78
export const SWIPE_MIN_SEG = 2.5
export const TAP_MAX_DIST = 12
export const TAP_MAX_MS = 280

export const PALETTE = {
  desk: '#EFE6D5',
  deskDeep: '#DFCEB4',
  deskGrid: 'rgba(35, 28, 22, 0.045)',
  boxWallTop: '#F8EEDB',
  boxWallBot: '#E8D4B2',
  boxInnerShadow: 'rgba(84, 56, 28, 0.16)',
  boxCorrugated: '#C2A073',
  boxCorrugatedDark: '#8E6B40',
  tape: 'rgba(245, 232, 196, 0.82)',
  tapeEdge: 'rgba(138, 108, 66, 0.28)',
  paper: '#FFFBF2',
  manila: '#F4E9D6',
  manilaDeep: '#E4D2B5',
  ink: '#231C16',
  inkSoft: '#5A4C3E',
  inkFaint: '#8B7760',
  brass: '#D89024',
  brassLight: '#F2C464',
  brassSoft: '#FBF0D6',
  bronze: '#965D0E',
  copper: '#B85A34',
  copperSoft: '#F4E1D7',
  vermilion: '#BF3D26',
  vermilionBright: '#DE4C32',
  vermilionDeep: '#7D2111',
  blush: '#F7DFD9',
  olive: '#56703D',
  oliveBright: '#769454',
  oliveSoft: '#E6ECDD',
  leather: '#6F4528',
  twine: '#BA8B53',
  twineDark: '#7D562D',
  twineStress: '#DE4C32',
  bubbleFill: 'rgba(255, 250, 236, 0.56)',
  bubbleRim: '#D89024',
  trailCore: '#FFFBF2',
  trailEdge: '#F2C464',
}

// Exact 24x24 AI platform logo SVG paths (referenced from E:\Cross-Context\popup\popup.js)
export const AI_LOGO_PATHS = {
  claude:
    'M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z',
  chatgpt:
    'M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z',
  gemini:
    'M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z',
  grok:
    'M9.27 15.29l7.978-5.897c.391-.29.95-.177 1.137.272.98 2.369.542 5.215-1.41 7.169-1.951 1.954-4.667 2.382-7.149 1.406l-2.711 1.257c3.889 2.661 8.611 2.003 11.562-.953 2.341-2.344 3.066-5.539 2.388-8.42l.006.007c-.983-4.232.242-5.924 2.75-9.383.06-.082.12-.164.179-.248l-3.301 3.305v-.01L9.267 15.292M7.623 16.723c-2.792-2.67-2.31-6.801.071-9.184 1.761-1.763 4.647-2.483 7.166-1.425l2.705-1.25a7.808 7.808 0 00-1.829-1A8.975 8.975 0 005.984 5.83c-2.533 2.536-3.33 6.436-1.962 9.764 1.022 2.487-.653 4.246-2.34 6.022-.599.63-1.199 1.259-1.682 1.925l7.62-6.815',
  perplexity:
    'M19.785 0v7.272H22.5V17.62h-2.935V24l-7.037-6.194v6.145h-1.091v-6.152L4.392 24v-6.465H1.5V7.188h2.884V0l7.053 6.494V.19h1.09v6.49L19.786 0zm-7.257 9.044v7.319l5.946 5.234V14.44l-5.946-5.397zm-1.099-.08l-5.946 5.398v7.235l5.946-5.234V8.965zm8.136 7.58h1.844V8.349H13.46l6.105 5.54v2.655zm-8.982-8.28H2.59v8.195h1.8v-2.576l6.192-5.62zM5.475 2.476v4.71h5.115l-5.115-4.71zm13.219 0l-5.115 4.71h5.115v-4.71z',
}

export const AI_PERSONAS = {
  claude: {
    id: 'claude',
    name: 'Claude',
    short: 'Cl',
    domain: 'claude.ai',
    body: '#D97742',
    belly: '#FCE8DC',
    trim: '#873A12',
    eye: '#231C16',
  },
  chatgpt: {
    id: 'chatgpt',
    name: 'ChatGPT',
    short: 'GP',
    domain: 'chatgpt.com',
    body: '#10A37F',
    belly: '#DCF5EC',
    trim: '#095D48',
    eye: '#231C16',
  },
  gemini: {
    id: 'gemini',
    name: 'Gemini',
    short: 'Ge',
    domain: 'gemini.google.com',
    body: '#3B82F6',
    belly: '#E3EEFF',
    trim: '#1D4ED8',
    eye: '#231C16',
  },
  grok: {
    id: 'grok',
    name: 'Grok',
    short: 'Gr',
    domain: 'grok.com',
    body: '#2C2725',
    belly: '#ECE8E4',
    trim: '#14110F',
    eye: '#231C16',
  },
  perplexity: {
    id: 'perplexity',
    name: 'Perplexity',
    short: 'Px',
    domain: 'perplexity.ai',
    body: '#0EA5B7',
    belly: '#DFF4F7',
    trim: '#0B5E69',
    eye: '#231C16',
  },
}

export const CHIP_META = {
  goal: { tag: 'goal', label: 'GOAL', detail: 'ShipList auth', fill: '#F2C464' },
  stack: { tag: 'stack', label: 'STACK', detail: 'React + PG16', fill: '#E59F62' },
  bug: { tag: 'bug', label: 'BUG', detail: ':5432 / 401', fill: '#E87A62' },
  tried: { tag: 'tried', label: 'TRIED', detail: 'Docker + CORS', fill: '#9AB874' },
  schema: { tag: 'schema', label: 'SCHEMA', detail: 'role_id FK', fill: '#E8B35C' },
  decide: { tag: 'decide', label: 'DECIDE', detail: 'SPA + Lax', fill: '#C98A5C' },
  next: { tag: 'next', label: 'NEXT', detail: 'useEffect()', fill: '#7FA162' },
}
