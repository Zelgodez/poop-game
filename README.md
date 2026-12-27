# BUTT SIMULATOR: Return Fire 3D

A self-contained browser physics comedy game. The original stretch toy remains at `/lab.html`; `/` is the campaign and sandbox.

## Run
Run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000/ or serve `dist/` with an HTTP static server. No build step, package install, account, or remote game service is required. Google Fonts are optional; local fallback fonts work if unavailable.

## Content
- Twelve selectable trials across sanitation lab, executive washroom, and orbital lavatory.
- Landing, target delivery, prop destruction, timed cleanup, noise masking, and combined objectives.
- Regular, hard, pellet, snake, diarrhea, cartoon red-streaked, corn, and rainbow stool.
- Directional exhaust and recoil; adjustable duration, power, and elasticity.
- Anchored/free-flight sandbox, locally saved mess, body materials and food modifiers.
- Destructible props, tank bursts, slippery stains, connected snake segments, and persistent debris.
- Eight-second recorded-state slow-motion replay; incident photo export.
- Local hot-seat duel, medals, field records, keyboard/touch/mouse and gamepad bindings.
- Volume, anatomy, red-streaked stool, and camera-shake settings.

## Checks
`node tests/physics.test.mjs`
`node tests/game.test.mjs`

The integration test runs the game logic against DOM/audio/renderer stubs. It checks all eight payload emissions, storage restoration and cleanup, anchored behavior, waiting for input, directional recoil, an actual first-trial landing trajectory, and all twelve completion predicates. Browser checks cover startup, controls, deposits, replay, and trial switching. Physical controller hardware and Steam Deck are not verified.

## Controls and saves

Drag each cheek independently with two fingers. On desktop Shift-drag to hold a cheek, then drag the other. Escape releases holds. Use the stick or arrow keys to aim, Space to toggle gas, P to fire, and W to wipe. Lob fires upward. Four wipes are available per run.

The game opens clean. Choose Resume previous sandbox from the menu to restore the last local save. Saves are specific to the browser and origin.

## Rendering and assets

Three.js renders the WebGL 2 scene in `dist/render.mjs`. The Canvas 2D compatibility renderer is in `dist/fallback.mjs`. Gameplay uses fixed substeps and planar collisions. Web Audio generates sound effects. The bathroom environment, mirror backdrop and surface atlas are included in dist. The original stretch lab is in lab.html and game.js.

The bundled Three.js modules and helper classes are distributed with their MIT license in `dist/vendor/THREE-LICENSE.txt`.
