// Handcrafted 8-level progression for CarryOver: Cut the Context.
// Coordinates live inside the centered cardboard box rect (x: 140..1140, y: 28..692).
// Each level ships with a deterministic `solution` timeline verified by puzzleEngine.test.js.

export const TITLE_LEVEL = {
  id: 0,
  title: 'Title',
  from: 'claude',
  to: 'chatgpt',
  autoHint: true,
  hintLines: [{ x1: 582, y1: 214, x2: 698, y2: 214 }],
  capsule: { x: 640, y: 274 },
  ropes: [{ id: 'tr1', ax: 640, ay: 164, length: 114 }],
  chips: [
    { id: 'tc1', tag: 'goal', x: 582, y: 368 },
    { id: 'tc2', tag: 'stack', x: 640, y: 404 },
    { id: 'tc3', tag: 'next', x: 698, y: 368 },
  ],
  target: { x: 640, y: 562 },
}

export const LEVELS = [
  // ── Level 1: Single vertical snip (teaches swipe-to-cut in 1 second) ──────
  {
    id: 1,
    title: 'First Cut',
    subtitle: 'Swipe across the twine to deliver context',
    from: 'claude',
    to: 'chatgpt',
    autoHint: true,
    hintLines: [{ x1: 565, y1: 182, x2: 715, y2: 182 }],
    capsule: { x: 640, y: 238 },
    ropes: [{ id: 'r1', ax: 640, ay: 118, length: 124 }],
    chips: [
      { id: 'c1', tag: 'goal', x: 640, y: 335 },
      { id: 'c2', tag: 'stack', x: 640, y: 425 },
      { id: 'c3', tag: 'bug', x: 640, y: 515 },
    ],
    target: { x: 640, y: 608 },
    solution: [
      { t: 0.2, type: 'cut', x1: 560, y1: 180, x2: 720, y2: 180 },
    ],
  },

  // ── Level 2: Two-rope pendulum swing + release at the apex ────────────────
  {
    id: 2,
    title: 'Double Tether',
    subtitle: 'Cut left to swing, then snip right at the peak',
    from: 'claude',
    to: 'chatgpt',
    hintLines: [
      { x1: 350, y1: 175, x2: 470, y2: 175 },
      { x1: 685, y1: 225, x2: 830, y2: 205 },
    ],
    capsule: { x: 430, y: 265 },
    ropes: [
      { id: 'r1', ax: 410, ay: 118, length: 152 },
      { id: 'r2', ax: 710, ay: 118, length: 320 },
    ],
    chips: [
      { id: 'c1', tag: 'goal', x: 540, y: 382 },
      { id: 'c2', tag: 'stack', x: 710, y: 438 },
      { id: 'c3', tag: 'tried', x: 870, y: 420 },
    ],
    target: { x: 925, y: 595 },
    solution: [
      { t: 0.15, type: 'cut', x1: 340, y1: 185, x2: 500, y2: 185 },
      { t: 1.95, type: 'cut', x1: 680, y1: 230, x2: 960, y2: 230 },
    ],
  },

  // ── Level 3: Proximity Auto-Attach Hook ───────────────────────────────────
  {
    id: 3,
    title: 'Auto-Hook',
    subtitle: 'Swing into the brass ring to catch a fresh tether',
    from: 'chatgpt',
    to: 'gemini',
    hintLines: [
      { x1: 270, y1: 195, x2: 420, y2: 175 },
    ],
    capsule: { x: 340, y: 258 },
    ropes: [
      { id: 'r1', ax: 340, ay: 118, length: 144 },
      { id: 'r2', ax: 555, ay: 118, length: 260 },
    ],
    hooks: [
      { id: 'h1', x: 720, y: 225, ringRadius: 115, maxLen: 165 },
    ],
    chips: [
      { id: 'c1', tag: 'stack', x: 510, y: 368 },
      { id: 'c2', tag: 'schema', x: 675, y: 345 },
      { id: 'c3', tag: 'next', x: 725, y: 455 },
    ],
    target: { x: 730, y: 596 },
    solution: [
      { t: 0.12, type: 'cut', x1: 280, y1: 185, x2: 420, y2: 185 },
      { t: 1.85, type: 'cut', x1: 480, y1: 220, x2: 720, y2: 220 },
      { t: 2.35, type: 'cut', x1: 620, y1: 275, x2: 860, y2: 275 },
    ],
  },

  // ── Level 4: Air Bellows (tap to puff sideways onto chips) ────────────────
  {
    id: 4,
    title: 'Air Bellows',
    subtitle: 'Tap the brass bellows to push context across the arc',
    from: 'chatgpt',
    to: 'gemini',
    hintLines: [
      { x1: 585, y1: 185, x2: 695, y2: 185 },
    ],
    capsule: { x: 640, y: 308 },
    ropes: [{ id: 'r1', ax: 640, ay: 118, length: 194 }],
    airs: [
      { id: 'a1', x: 365, y: 295, angle: 0, range: 360, halfAngle: 0.56, force: 2700 },
      { id: 'a2', x: 915, y: 295, angle: Math.PI, range: 360, halfAngle: 0.56, force: 2700 },
    ],
    chips: [
      { id: 'c1', tag: 'goal', x: 735, y: 282 },
      { id: 'c2', tag: 'bug', x: 545, y: 282 },
      { id: 'c3', tag: 'schema', x: 605, y: 470 },
    ],
    target: { x: 640, y: 604 },
    solution: [
      { t: 0.2, type: 'puff', id: 'a1' },
      { t: 0.95, type: 'puff', id: 'a2' },
      { t: 2.38, type: 'cut', x1: 480, y1: 185, x2: 680, y2: 185 },
    ],
  },

  // ── Level 5: Anti-Gravity Bubble + Air Push over 429 Spikes ───────────────
  {
    id: 5,
    title: 'Bubble Float',
    subtitle: 'Float over the 429 spikes, puff right, then pop the bubble',
    from: 'gemini',
    to: 'grok',
    hintLines: [
      { x1: 350, y1: 162, x2: 470, y2: 162 },
    ],
    capsule: { x: 410, y: 215 },
    ropes: [{ id: 'r1', ax: 410, ay: 118, length: 100 }],
    bubbles: [{ id: 'b1', x: 410, y: 362, r: 48 }],
    airs: [
      { id: 'a1', x: 245, y: 245, angle: -0.1, range: 470, halfAngle: 0.68, force: 2650 },
    ],
    hazards: [
      { id: 'hz1', type: 'spike', label: '429', x: 625, y: 545, w: 42, h: 280, angle: 0 },
    ],
    chips: [
      { id: 'c1', tag: 'bug', x: 410, y: 295 },
      { id: 'c2', tag: 'tried', x: 625, y: 185 },
      { id: 'c3', tag: 'decide', x: 730, y: 392 },
    ],
    target: { x: 730, y: 595 },
    solution: [
      { t: 0.12, type: 'cut', x1: 340, y1: 165, x2: 480, y2: 165 },
      { t: 2.05, type: 'puff', id: 'a1' },
      { t: 4.10, type: 'pop', id: 'b1' },
    ],
  },

  // ── Level 6: Cache Bounce Pad ricochet over a 429 barrier ─────────────────
  {
    id: 6,
    title: 'Cache Bounce',
    subtitle: 'Drop onto the spring pad to vault over the rate limit',
    from: 'gemini',
    to: 'grok',
    hintLines: [
      { x1: 315, y1: 168, x2: 435, y2: 168 },
    ],
    capsule: { x: 375, y: 225 },
    ropes: [{ id: 'r1', ax: 375, ay: 118, length: 110 }],
    bumpers: [
      // Angled spring pad pointing up-right
      { id: 'p1', ax: 295, ay: 455, bx: 455, by: 545, restitution: 1.08 },
    ],
    hazards: [
      { id: 'hz1', type: 'spike', label: '429', x: 620, y: 560, w: 46, h: 250, angle: 0 },
    ],
    chips: [
      { id: 'c1', tag: 'schema', x: 375, y: 345 },
      { id: 'c2', tag: 'decide', x: 630, y: 392 },
      { id: 'c3', tag: 'next', x: 865, y: 505 },
    ],
    target: { x: 945, y: 595 },
    solution: [
      { t: 0.15, type: 'cut', x1: 310, y1: 165, x2: 440, y2: 165 },
    ],
  },

  // ── Level 7: Rope-crawling Glitch Bug + Moving Shredder ───────────────────
  {
    id: 7,
    title: 'Glitch Bug',
    subtitle: 'Snip the infested rope before the bug corrupts context',
    from: 'grok',
    to: 'perplexity',
    hintLines: [
      { x1: 305, y1: 185, x2: 435, y2: 165 },
    ],
    capsule: { x: 400, y: 252 },
    ropes: [
      { id: 'r1', ax: 385, ay: 118, length: 140 },
      { id: 'r2', ax: 645, ay: 118, length: 292 },
    ],
    bugs: [
      { id: 'bg1', ropeId: 'r1', start: 0.08, speed: 46 },
    ],
    hazards: [
      { id: 'hz1', type: 'shredder', label: 'FULL', ax: 520, ay: 485, bx: 730, by: 485, period: 3.4, phase: 0, r: 28 },
    ],
    chips: [
      { id: 'c1', tag: 'goal', x: 525, y: 368 },
      { id: 'c2', tag: 'bug', x: 660, y: 405 },
      { id: 'c3', tag: 'next', x: 838, y: 455 },
    ],
    target: { x: 838, y: 596 },
    solution: [
      { t: 0.25, type: 'cut', x1: 320, y1: 185, x2: 460, y2: 185 },
      { t: 2.02, type: 'cut', x1: 600, y1: 230, x2: 900, y2: 230 },
    ],
  },

  // ── Level 8: Full Handoff Finale (ropes + bubble + bellows + bounce + 429) ─
  {
    id: 8,
    title: 'Full Handoff',
    subtitle: 'Chain every trick to bring context live to perplexity.ai',
    from: 'claude',
    to: 'perplexity',
    hintLines: [
      { x1: 285, y1: 168, x2: 410, y2: 168 },
    ],
    capsule: { x: 345, y: 215 },
    ropes: [
      { id: 'r1', ax: 345, ay: 118, length: 102 },
    ],
    bubbles: [
      { id: 'b1', x: 345, y: 365, r: 48 },
    ],
    airs: [
      { id: 'a1', x: 225, y: 230, angle: -0.06, range: 470, halfAngle: 0.68, force: 2950 },
    ],
    hooks: [
      { id: 'h1', x: 755, y: 175, ringRadius: 118, maxLen: 168 },
    ],
    bugs: [],
    hazards: [
      { id: 'hz1', type: 'spike', label: '429', x: 560, y: 565, w: 46, h: 240, angle: 0 },
      { id: 'hz2', type: 'spike', label: '429', x: 960, y: 565, w: 44, h: 240, angle: 0 },
    ],
    chips: [
      { id: 'c1', tag: 'goal', x: 345, y: 295 },
      { id: 'c2', tag: 'stack', x: 565, y: 145 },
      { id: 'c3', tag: 'next', x: 760, y: 455 },
    ],
    target: { x: 760, y: 598 },
    solution: [
      { t: 0.12, type: 'cut', x1: 270, y1: 165, x2: 420, y2: 165 },
      { t: 2.05, type: 'puff', id: 'a1' },
      { t: 2.75, type: 'puff', id: 'a1' },
      { t: 4.10, type: 'pop', id: 'b1' },
      { t: 4.72, type: 'cut', x1: 680, y1: 230, x2: 860, y2: 230 },
    ],
  },
]
