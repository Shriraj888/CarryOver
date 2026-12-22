# CarryOver: Cut the Context

**Snip the session ropes. Carry `context` across.** A tactile *Cut the Rope*-style physics puzzle game set inside a sunlit drafting cardboard box about moving project context between AI chats (`claude.ai` → `chatgpt.com` → `gemini.google.com` → `grok.com` → `perplexity.ai`).

Built at **LARPATHON**, 22 December 2026. Inspired by **[Cross Context](https://github.com/Shriraj888/Cross-Context)**, a browser extension that carries a conversation from one AI chat to another.

## Play

```bash
npm install
npm run dev
```

## Controls

- **Swipe / Drag** across twine ropes to **cut** them (mouse or touch)
- **Tap** floating **Bubbles** to pop them and **Brass Bellows** to puff sideways
- **`H`**: Toggle cut hint · **`R`**: Instant restart · **`M`**: Mute / unmute · **`Esc`**: Level select

## How the game maps to the real problem

| Game element | The real problem | How you solve it |
|---|---|---|
| **`context` context capsule** | Your active project state stuck in one chat | Swing it intact into the next AI's prompt mouth |
| **Pinned session ropes & auto-hooks** | Conversations tangled inside rate-limited threads | Swipe cleanly and chain swings through brass rings |
| **3 Context Chips per stage** | Key facts (`GOAL`, `STACK`, `BUG`, `SCHEMA`, `DECIDE`, `TRIED`, `NEXT`) buried in history | Collect them along the swing, puff, bubble, or bounce arc |
| **Air bellows, bubbles & spring pads** | Workarounds required to carry context forward | Puff sideways, float past blockers, and pop at the right moment |
| **`429` spikes, `context window full` shredder & Glitch Bugs** | Rate limits, truncation, and corrupted context | Cut infested ropes early and steer clear of hazards |
| **Level 8 finale receipt** | Deciding how much context to transfer | Compare **Full Markdown (`context.md`)** (full transcript) vs **2-Pass Briefing** (summary only) |

> Cutting ropes, popping bubbles, puffing bellows, and collecting chips are **game mechanics**. `context` reflects what Cross Context actually does: capture a conversation as a local snapshot (`context`) and transfer it to another AI as **Full Markdown `.md`** (includes full transcript) or an optional **2-Pass AI Briefing** (summary only, no full transcript).

## Tests & Build

```bash
npx vitest run
npm run build
```

Built with React 18, Vite 6, HTML5 2D Canvas (custom sub-stepped Verlet rope solver), and synthesized Web Audio API foley — zero backend and no external image/audio assets.
