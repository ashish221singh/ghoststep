# OFFGRID

[Play OFFGRID in your browser](https://ashish221singh.github.io/offgrid/)

After building, open index.html directly in a WebGL 2 browser with the adjacent files in place. The offline bundle includes both character rigs, the portal, Three.js and the game logic.

Move with WASD, arrows or adjacent tiles. Space waits. E reveals hazards once per crossing. H suggests a safe move. R retries. Escape opens the field guide. Progress saves between crossings in browser storage. File URL storage behaviour varies by browser.

## Development

Use Node 22.23 or newer. Run npm ci, then npm run build to typecheck and bundle the TypeScript game using Vite. The root game.js is a copy of the Vite library output. For automated tests install the matching browser with npx playwright install chromium, then run npm test. The test drives the 15 crossings using keyboard events and shortest routes and visits both endings.

The included models were authored programmatically via the Blender Python API. To regenerate them in a clean environment, run uv run --python 3.11 --with bpy==4.5.3 --with 'numpy<2' assets.py and rebuild. This replaces the generated files under models/. Skeletons are animated in scene.ts. The remaining set uses modular Three.js geometry with precomputed vertex lighting and live shadows. fx.ts contains GPU weather and water. The environment paintings under concepts/ are backdrop art.

The game uses two original audio layers with threat-dependent volume, Web Audio effects and captions for the plot. The siblings alternate by encounter. The machine behaviour consists of deterministic patrols. Session length depends on retries and time spent planning.

## Title screen

Select a gatekeeper emblem to pin it for this session. The choice is visual only. The sentry cycles automatically until a selection is made, except with reduced motion enabled. The gate scene is original generated artwork with live canvas effects.

Grok, Muse, Claude, Gemini, OpenAI and DeepSeek marks come from [Lobe Icons](https://github.com/lobehub/lobe-icons) under the [MIT license](agents/LICENSE). The Instinct mark is its [website icon](https://www.humaninstinct.com/apple-touch-icon.png). All trademarks belong to their respective owners. OFFGRID is independent and does not call any AI services.
