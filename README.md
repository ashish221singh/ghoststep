# GHOSTSTEP

[Play GHOSTSTEP in your browser](https://ashish221singh.github.io/offgrid/)

After building, open index.html directly in a modern browser with the adjacent files in place. The game draws the runner, patrols and scenery in Canvas 2D. Keep voice/ alongside index.html for narration.

Move with WASD, arrows or adjacent tiles. Space waits. E reveals hazards once per crossing. H suggests a safe move. R retries. Escape opens the field guide. Progress saves between crossings in browser storage. File URL storage behaviour varies by browser.

## Development

Use Node 22.23 or newer. Run npm ci, then npm run build to typecheck and bundle the TypeScript game using Vite. The root game.js is a copy of the Vite library output. For automated tests install the matching browser with npx playwright install chromium, then run npm test. The test drives the 15 crossings using keyboard events and shortest routes and visits both endings.

The game uses an original electronic loop that ducks under danger warnings, Web Audio effects and short interface cues. The machine behaviour consists of deterministic patrols. Session length depends on retries and time spent planning.

## Title screen

Seven drones guard the entrance on the title screen. Each tracks and fires at a runner in its own lane. Reduced motion freezes the scene. The gate and animated pixel city are drawn on canvas in skyline.ts.

Grok, Muse, Claude, Gemini, OpenAI and DeepSeek marks come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](agents/LICENSE). The Instinct mark is its [website icon](https://www.humaninstinct.com/apple-touch-icon.png). All trademarks belong to their respective owners. GHOSTSTEP is independent and does not call any AI services.

Each crossing opens with a 10.8-second pixel animation drawn in cinema.ts. Pause or skip it, or replay it from the briefing. Reduced motion opens the briefing directly.

The opening shot changes by stage. The preview uses the current board and its first five solution steps. Crossings 1–12 have spoken transmissions generated with Sound. Crossings 13–15 have captions and music only.

New run requires confirmation when a crossing is saved. Cancel, close or Escape preserves the checkpoint. Confirming clears offgrid1 immediately. The separate ghoststepRecords entry keeps the furthest crossing cleared and fewest turns for a complete run. Both are local to this browser and origin. Use node reset-test.cjs to check the confirmation and interactive guide.

The first run asks for an optional display name (ghoststepName). Each three crossings unlocks a 1080 × 1350 PNG in Memory cards. Changing the name updates every card locally. Players choose where to share. Save PNG and Copy message are available for apps that drop attachments or captions. Run node cards-test.cjs to check downloads and simulated share requests without posting.
