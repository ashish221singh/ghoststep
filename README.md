# GHOSTSTEP

[Play GHOSTSTEP in your browser](https://ashish221singh.github.io/offgrid/)

After building, open index.html directly in a WebGL 2 browser with the adjacent files in place. The offline bundle includes both character rigs, the portal, Three.js and the game logic.

Move with WASD, arrows or adjacent tiles. Space waits. E reveals hazards once per crossing. H suggests a safe move. R retries. Escape opens the field guide. Progress saves between crossings in browser storage. File URL storage behaviour varies by browser.

## Development

Use Node 22.23 or newer. Run npm ci, then npm run build to typecheck and bundle the TypeScript game using Vite. The root game.js is a copy of the Vite library output. For automated tests install the matching browser with npx playwright install chromium, then run npm test. The test drives the 15 crossings using keyboard events and shortest routes and visits both endings.

The included models were authored programmatically via the Blender Python API. To regenerate them in a clean environment, run uv run --python 3.11 --with bpy==4.5.3 --with 'numpy<2' assets.py and rebuild. This replaces the generated files under models/. Skeletons are animated in scene.ts. The remaining set uses modular Three.js geometry with precomputed vertex lighting and live shadows. fx.ts contains GPU weather and water. The environment paintings under concepts/ are backdrop art.

The game uses an original electronic loop that ducks under danger warnings, Web Audio effects and short interface cues. The machine behaviour consists of deterministic patrols. Session length depends on retries and time spent planning.

## Title screen

Seven drones guard the entrance on the title screen. Each tracks and fires at a runner in its own lane. Reduced motion freezes the scene. The gate and animated pixel city are drawn on canvas in skyline.ts.

Grok, Muse, Claude, Gemini, OpenAI and DeepSeek marks come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](agents/LICENSE). The Instinct mark is its [website icon](https://www.humaninstinct.com/apple-touch-icon.png). All trademarks belong to their respective owners. GHOSTSTEP is independent and does not call any AI services.

Each crossing opens with a 10.8-second pixel animation drawn in cinema.ts. Pause or skip it, or replay it from the briefing. Reduced motion opens the briefing directly.
