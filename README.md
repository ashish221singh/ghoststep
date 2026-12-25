# GHOSTSTEP — Remember the Way Out

The agents stole every thought but one. Can you remember the way out?

**[Play GHOSTSTEP in your browser](https://ashish221singh.github.io/ghoststep/)**

[![GHOSTSTEP title screen with seven drones guarding the city gate](ghoststep.png)](https://ashish221singh.github.io/ghoststep/)

## How to play

Memorize the red traps before they fade. Each move advances the patrols by one turn. Watch the red brackets, collect the gold relays and reach the green gate.

| Action | Controls |
| --- | --- |
| Move | Arrow keys, WASD or tap an adjacent tile |
| Wait | Space |
| Reveal traps once | E |
| Hint | H |
| Retry | R |
| Field Guide | Escape |

## Five chapters, 15 crossings

Travel through The Spillway, Drowned Station, Hanging Forest, The Dead City and The God Machine. Each chapter unlocks a personalized memory card. The last crossing leads to two possible endings.

Each crossing opens with a 10.8-second pixel animation drawn in cinema.ts. Pause or skip it, or replay it from the briefing. Reduced motion opens the briefing directly.

The opening shot changes by stage. The preview uses the current board and its first five solution steps. Crossings 1–12 have spoken transmissions generated with Sound. Crossings 13–15 have captions and music only.

New run requires confirmation when a crossing is saved. Cancel, close or Escape preserves the checkpoint. Confirming clears offgrid1 immediately. The separate ghoststepRecords entry keeps the furthest crossing cleared and fewest turns for a complete run. Both are local to this browser and origin. Use node reset-test.cjs to check the confirmation and interactive guide.

The first run asks for an optional display name (ghoststepName). Each three crossings unlocks a 1080 × 1350 PNG in Memory cards. Changing the name updates every card locally. Players choose where to share. Save PNG and Copy message are available for apps that drop attachments or captions. Run node cards-test.cjs to check downloads and simulated share requests without posting.

## Development

Use Node.js 22.23 or newer. The game uses TypeScript and Canvas 2D. To play locally, open index.html with its assets in place. Browser storage on file URLs varies by browser.

```sh
npm ci
npm run build
npx playwright install chromium
npm test
node checkpoint-test.cjs
node reset-test.cjs
node cards-test.cjs
```

The build type-checks the game and copies the Vite bundle to game.js. GitHub Pages serves the root of main. Include the rebuilt game.js when changing TypeScript.

## Art and audio

The game uses an original electronic loop that ducks under danger warnings, Web Audio effects and short interface cues. The machine behaviour consists of deterministic patrols. Session length depends on retries and time spent planning.

Seven drones guard the entrance on the title screen. Each tracks and fires at a runner in its own lane. Reduced motion freezes the scene. The gate and animated pixel city are drawn on canvas in skyline.ts.

Grok, Muse, Claude, Gemini, OpenAI and DeepSeek marks come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](agents/LICENSE). The Instinct mark is its [website icon](https://www.humaninstinct.com/apple-touch-icon.png). All trademarks belong to their respective owners. GHOSTSTEP is independent and does not call any AI services.

Chapter sharing counts three initial tries, one per crossing, plus each failed crossing or manual restart. Moves and waits only advance the turn counter. The archive keeps the lowest try count per chapter. Older chapters without retry history share without a score.

## Analytics

Only the public GitHub Pages path loads GA4, after opt-in. Change this in Field Guide under Progress and personal bests. Names, card text, files and checkpoint contents stay out of game events. The game works without analytics. Local files and users who decline or block analytics are excluded.

The optional reporting CLI uses a desktop OAuth client with the Analytics read-only scope. Keep its JSON file at `~/.config/ghoststep/client.json` outside the repository. Run `npm ci` and `node reports.mjs --login` on the reporting machine. Only the owner is configured as a test user. If authorization expires, repeat the login command. The refresh token stays in the same local configuration directory.

Run `node reports.mjs 7` for seven days including today, or `node reports.mjs --live` for the last 30 minutes. Compare users for page_view and play to see visitors and players. Counts for play include each crossing attempt. Chapter shares count resolved Web Share requests, which cannot confirm a published post. Copies and save clicks are separate. Run `node analytics-test.cjs` to test without sending data.
