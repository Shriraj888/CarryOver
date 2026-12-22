# CarryOver

**Don't lose your context.** A browser game about hitting an AI chat's rate limit mid-project and getting your whole project across to the next model.

Built at **LARPATHON**, 22 December 2026. Inspired by **[Cross Context](https://github.com/Shriraj888/Cross-Context)**, a browser extension by the same author that carries a conversation from one AI chat to another.

## Play

**Live link:** TBD — deploy `dist/` and paste the URL here before submitting.

Or run it locally:

```bash
npm install
npm run dev
```

## The real problem

You're deep in a project with one AI. Then the rate limit or context limit hits. The next chat starts blank, so you have to re-explain your goal, stack, the current error, what you already tried, and the decisions you've locked in — while old plans and chatter compete for the new model's limited context window.

CarryOver turns that into a playable workbench: left side is the **locked old chat**, right side is the **blank new chat** with a limited space meter.

## How the game maps to the problem

| Game element | The problem in real life | How you solve it |
|---|---|---|
| **KEEP/SKIP message cards** | The facts you need are buried in a long chat | Pick the goal, stack, live error, attempts, decisions, and next step |
| **Space meter (token budget)** | The new model's context window is limited | Leave out old plans and chatter; shorten only where it is safe |
| **Truncation guillotine** | Long prompts get their newest messages cut off first | Keep the handoff under budget so nothing at the bottom gets shredded |
| **Confused AI replies** | A model without background rewrites your stack or repeats failed fixes | Watch the reply and the live app preview to see what broke |
| **Patience bar** | Every confused reply drains your patience | Fix the handoff before patience reaches zero |
| **Shift 3 flood** | New junk keeps popping into a busy chat | Remove the clutter already in your draft before sending |
| **Capture `con_01` (Level 4)** | Re-explaining everything by hand is exhausting | One click saves the whole chat as a local snapshot and transfers it to a new AI |

> Choosing, shortening, and removing cards are **game mechanics** to make the problem feel real. Level 4's capture-and-transfer reflects what Cross Context actually does: it stores the chat as a snapshot (e.g. `con_01`) and carries it to another AI as a Markdown file, with an optional 2-pass structured briefing and a copy/drag fallback.

## The 4 levels

1. **Pick Only What Matters** — First rate-limit slam. Pick the four facts that matter and skip the abandoned Firebase plan and small talk.
2. **Shorten to Fit** — Everything you need won't fit at full length. Shorten safe messages, and notice when a shorten cuts a key detail (`role_id FK`).
3. **Busy Chat Flood** — Your draft already has clutter and more keeps popping in. Clear the junk and send a clean handoff before newest facts get guillotined.
4. **One-Click Rescue** — Stop sorting by hand. Capture the whole chat as `con_01` and transfer it as Full Markdown or a 2-Pass Briefing. Then see the end receipt compare manual vs one-click.

## Controls

- **Click** a card to add/remove it, or **drag** it into the new chat
- **1–9** toggle cards in manual levels
- **Shorten** chips compact long cards (watch the red cut warning)
- **C** starts Capture in Level 4
- **Enter** sends / advances; **H** shows a hint; **M** mutes sound
- Title screen has **Try One-Click Demo (Level 4)** to jump straight to the payoff
- Top-bar level pips jump between levels (this restarts that level with full patience and fresh run stats)

## Tests

```bash
npx vitest run
npm run build
```

Rules, reducer, shift balance, truncation, hints, lock states, and the full 4-level victory path are covered.

## Tech stack

React 18 + Vite 6 + plain CSS. Sound effects are synthesized in the browser with the Web Audio API — no audio assets. No backend.
