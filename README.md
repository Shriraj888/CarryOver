# CarryOver — Cut the Context

<p align="center">
  <img src="./docs/hero.jpg" alt="CarryOver — interactive physics puzzle game illustrating AI context loss and our proposed approach" width="100%" />
</p>

An interactive *Cut the Rope*-style physics puzzle game illustrating the pain of **AI context loss** and our **proposed approach** for carrying conversations between AI chats.

**Try it live:** [carry-over.live](https://www.carry-over.live/) *(powered by a `.live` domain from [Name.com](https://www.name.com))*

> **Concept Preview:** The browser extension/solution has **not been built yet**. CarryOver demonstrates the problem we face today and the approach we plan to use to solve it.

---

## The Problem

| Issue | What happens |
|---|---|
| **Context Window Full (`CTX FULL`)** | Long debugging chats hit 100% — earlier code, constraints, and goals get forgotten. |
| **Rate & Message Limits (`HTTP 429`)** | Threads lock mid-fix behind cooldowns until quotas reset hours later. |
| **0% Memory Across Models** | Opening a new AI means re-explaining your stack, bugs, and failed attempts from scratch. |
| **Broken Copy-Paste** | Giant transcripts split code fences and bury key decisions in filler text. |

## Our Proposed Approach

1. **Capture (Scrape):** Read messages directly from an open AI chat tab — local-first, no manual copy-paste.
2. **Save Snapshot (`con_01.md`):** Store the conversation in the browser as a portable, boundary-safe Markdown file.
3. **Transfer & Inject:** Open the target AI and attach `con_01.md` automatically (with text insertion, copy, or drag-and-drop fallback).

**Planned transfer modes:**
- **Full Markdown (`con_01.md`):** Full transcript kept local in the browser until sent.
- **2-Pass AI Briefing (optional):** User-supplied API key distills stack, errors, decisions, and next steps (summary only).

**Planned supported platforms (5/5, Source & Target):** Claude · ChatGPT · Gemini · Grok · Perplexity.

---

## Two Ways to Play Every Level

When a level starts, a **Scrape → Plot** intro extracts the context ball and 3 chips from the Source Chat panel onto the board, then spotlights the **Approach** dock beside the rope:

- **Traditional Approach:** Manually swipe/cut session ropes, pop bubbles, and puff bellows to carry context across hazards.
- **Scrapper Approach:** Watch an automated twin-rotor Scrapper drone collect the parcel and all 3 chips along a hazard-avoiding arc, then inject `con_01.md` directly into the target AI (`1x`/`2x` speed or Skip).

## Features

- **Custom `FROM → TO` selector:** Pick any source AI (rendered as the swinging ball's logo) and any target AI (rendered as the receiver character).
- **Live Source & Target AI cards:** Show context-full warning tags (`CTX FULL`, `LIMIT REACHED`, `TOKEN CAP HIT`, `429 RATE LIMIT`, `THREAD FULL`), context window meters, scraping beam, and injection progress.
- **Problem Modal (`PROBLEM` button):** Full breakdown of the problem, proposed approach, privacy plan, and target platforms.
- **8 handcrafted levels** with deterministic solvability tests and a **Demo Unlock All** toggle.
- **Responsive layout:** Adapts across desktop, short laptops, tablets, and portrait/landscape phones with vertical playfield spacing and stacked mobile AI cards.
- **Synthesized Web Audio foley:** Zero external image or audio assets.

---

## Quick Start

```bash
npm install
npm run dev
```

```bash
npx vitest run   # Run 25 physics, intro & solvability tests
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build locally
```

## Controls

| Input | Action |
|---|---|
| **Swipe / Drag** (mouse or touch) | Cut twine ropes (Traditional mode) |
| **Tap** | Pop bubbles / puff air bellows |
| **Traditional / Scrapper buttons** | Switch approach on the current level |
| **`H`** | Toggle cut hint |
| **`R`** | Restart current level |
| **`M`** | Mute / unmute audio |
| **`Esc`** | Close modal / return to level select |

## Levels

| # | Title | Focus |
|---|---|---|
| 1 | First Cut | Single vertical snip |
| 2 | Double Tether | Two-rope pendulum swing |
| 3 | Auto-Hook | Proximity auto-attach ring |
| 4 | Air Bellows | Tap-to-puff directional blasts |
| 5 | Bubble Float | Anti-gravity bubble over `429` spikes |
| 6 | Cache Bounce | Spring pad ricochet over rate limit |
| 7 | Glitch Bug | Cut infested rope before bug climbs down |
| 8 | Full Handoff | Finale combining every mechanic + transfer mode receipt |

## Project Structure

```text
src/
├── App.jsx                        # Game loop, screen flow, input & approach prompt
├── components/
│   ├── AiLogo.jsx                 # Official inline SVG marks for 5 AI platforms
│   ├── HudOverlay.jsx             # HUD, mobile AI cards, approach dock & spotlight
│   ├── LevelSelectOverlay.jsx     # 8-level grid with stars & Demo Unlock toggle
│   ├── ProblemModal.jsx           # Problem, proposed approach & planned platforms modal
│   ├── ReceiptOverlay.jsx         # Completion bridge, comparison & finale receipt
│   ├── TargetPickerOverlay.jsx    # Live FROM/TO AI platform selector
│   └── TitleOverlay.jsx           # Home screen with problem & approach side panels
├── game/
│   ├── audio.js                   # Web Audio API foley synthesizer
│   ├── levels.js                  # 8 level definitions + title scene + solutions
│   ├── puzzleConstants.js         # Physics constants, palette & AI personas
│   ├── puzzleEngine.js            # Verlet solver, Scrapper AI & scrape-then-plot intro
│   ├── puzzleEngine.test.js       # 25 Vitest unit & solvability tests
│   ├── puzzleRenderer.js          # HTML5 2D Canvas renderer & responsive scaling
│   └── storage.js                 # localStorage persistence (stars, best runs, unlock)
└── styles/                        # Design tokens, base reset & responsive styles
```

## Tech Stack

React 18 · Vite 6 · HTML5 2D Canvas · Custom Verlet physics · Web Audio API · Lucide React · Vitest

**Domain:** `.live` domain (`carry-over.live`) from [Name.com](https://www.name.com)
