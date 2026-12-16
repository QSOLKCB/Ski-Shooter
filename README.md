# Ski-Shooter — UPDRAFT

**Ski the ridges. Burn for altitude. Bring the core home.**

A standalone, original browser aerial shooter built with [VANILLAJS v1.0.0](https://github.com/QSOLKCB/VANILLAJS/releases/tag/v1.0.0) and credited [LibreQuake](https://github.com/lavenderdotpet/LibreQuake) art and sound. Native HTML, CSS and JavaScript. **No NPM, install, CDN, account, telemetry or game server.**

## Play locally

```sh
uv run --offline --no-project python -m http.server 8000 --bind 127.0.0.1 --directory site
# Open http://localhost:8000
```

Plain `python3` also works in place of `uv run --offline --no-project python`. Use a browser with WebGL and hardware acceleration. Serve over HTTP(S); opening `index.html` with `file://` does not support the module/asset loading. Once downloaded, local play needs no internet. Hosted offline reload/service-worker support is not included.

**Raid:** clear six airborne sentries, collect the orange core across the basin, and return to the cyan landing zone. The landing zone repairs armour. **Flight school** uses the same mission, with passive sentries and no self-splash damage.

| Action | Control |
| --- | --- |
| Move / strafe | WASD |
| Ski and preserve momentum | Hold Space |
| Jet upward | Hold right mouse, Shift or E |
| Aim | Captured mouse; arrow keys or drag fallback |
| Fire selected weapon | Left mouse or F |
| Select / cycle | 1–4 / Q or mouse wheel |
| Pause and release cursor | Escape or Pause |

### Basin patrol

Look up as you leave the landing zone. Scouts close in, flankers circle and guards range around the core route. They break away at close range and lose track of you behind ridges. Flight School keeps them on patrol. The brackets show role, manoeuvre and armour. A directional cue helps you find the nearest remaining pilot, then the core and home.

| Slot | Equipment | Flight behaviour |
| --- | --- | --- |
| 1 | Disc Launcher | Splash and disc jumps |
| 2 | Pulse Weaver | Rapid stream of blue pulses |
| 3 | Prism Fan | Five short-lived pink shards per volley |
| 4 | Star Lance | Fast golden bolt with a long recharge |

Touch **SWAP** to cycle. All four slots are available at launch. Switching keeps the current recharge timer. The lead diamond accounts for each projectile’s speed and lifetime. Each shard counts separately in debrief accuracy.

**Flight settings** offers optional FPSJS glow. It starts off and caps the scene’s longest edge at 1280 pixels when active. Reduced motion also disables banking.

### Controller (Xbox / standard gamepad)

| Control | Action |
| --- | --- |
| Left stick / right stick | Move and strafe / look |
| Hold A or LB | Ski |
| Hold LT or RB | Jet |
| RT | Fire selected weapon |
| Y or D-pad right / left | Next / previous weapon in flight |
| Start | Pause / resume |
| D-pad or left stick, A, B | Menus: move focus, activate (←/→ adjust a setting), close settings or resume |

The browser must expose the standard Gamepad mapping. A controller arms only after every button and stick returns to neutral, again after any pause, resume or controller change, so a held trigger never fires and a held A never selects. A controller launch does not capture the mouse. Look speed and inversion are in **Flight settings**.

Settings and personal bests (best time per mode for recovered cores, best score for any finished run) are saved in this browser when storage is available; stored values are validated and anything out of range falls back to the defaults.

Release jets to recharge. Aim at the optional hollow diamond to intercept a moving target; the guide accounts for partial inheritance of your velocity. Jets provide upward thrust, not unconstrained flight. Touch buttons and drag aiming are included; competitive touch ergonomics are unverified.

The mission is session-only. Restarting or reloading resets the run. Enemy respawns, saving, CTF teams and multiplayer are not included in 0.1.

## What is implemented

- A 512 × 512 metre terrain basin, skiing, slope acceleration, air steering, energy-limited jets and speed/altitude instrumentation.
- Six reactive airborne sentries with projectile attacks, full-volume projectile sweeps, terrain obstruction, splash damage, midair bonuses, self-splash impulse and an optional lead guide.
- A complete solo mission with armour, failure, core collection, return and debrief; passive-enemy training mode.
- Actual LibreQuake first-frame Enforcer and rocket-launcher meshes with original skins, concrete textures and weapon sounds. Pilots bank with their flight packs using a single pose. Three original procedural models have distinct colours and synthesised sounds.
- VANILLAJS fixed clocks, vector/camera math, swept AABBs/moving-target queries and the release’s retained-buffer WebGL renderer. Terrain and gameplay extensions are game-owned.
- OPT-based effect staging with reusable typed buffers, exact unchanged-upload detection and redraw-on-change menus/pause. See [measured rendering results](docs/OPTIMIZATION.md); visual detail and simulation rate are preserved.
- Pause on Escape, lost focus, hidden tab and pointer-lock loss; held inputs are cancelled. Catch-up is capped, and render positions interpolate between physics ticks. Frames within 0.5 ms of a whole number of 120 Hz ticks are snapped, so the rounded timestamps of a 60 Hz display give exactly two ticks per frame instead of alternating 1/2/3. The time removed or added is carried as bounded drift and repaid, so simulation time always tracks the wall clock to within 0.5 ms, including at steady rates such as 125 Hz or 61 Hz (`src/pacing.js`).
- Standard-gamepad flight and menu navigation (`src/gamepad.js`, adapted from QSOLKCB BLOAT-OPS/QwakeTF/ARCADE and VANILLAJS input patterns), plus locally saved settings and personal bests (`src/prefs.js`).
- An exact broadphase (`src/broadphase.js`) in front of the pinned VANILLAJS collision queries: about 2× less simulation CPU for the mission pilot and about 6× in heavy combat, with every tick's complete state proven identical. See [the simulation measurements](docs/OPTIMIZATION.md#simulation-broadphase-exact).
- Local Web Audio, settings for sensitivity/FOV/resolution/lead guide/reduced motion, and a visible WebGL failure message.

The physics is an arcade approximation: an upright 1 × 1.8 × 1 metre body against pylons, feet contact against a piecewise planar heightfield, capped velocity and substepped terrain motion. Decorative rocks outside the central corridor do not collide. The ground sampler uses the exact rendered triangles. Terrain projectile sweeps split at grid and triangle boundaries; targets use translating AABBs. The lead marker assumes constant target velocity, while sentry tracks curve. Splash has terrain/pylon occlusion and distance falloff; terrain contact radius is a vertical offset approximation.

## Development and verification

Python 3 and Node 22+ are used for developer checks; there are **no packages to install**. Node is not required to play or to build the static package.

```sh
bun test tests/*.test.mjs  # optional second runtime
node --test tests/*.test.mjs
node scripts/bench-render.mjs
node scripts/parity-ab.mjs HEAD --time
python3 scripts/verify.py
python3 scripts/build.py
python3 -m http.server 8000 --directory dist
```

`scripts/verify.py` checks upstream hashes, regenerates first-frame model conversions byte-for-byte and checks JavaScript syntax. `scripts/build.py` copies only allowlisted runtime files and generates a SHA-256 manifest. `UPSTREAM.json` records source commits, file paths and hashes. The full originals remain in the source tree; runtime packaging excludes source MDLs and the palette.

Tests cover terrain/mesh agreement, an independent ray/triangle intersection oracle, intermediate-ridge hits, momentum, finite fuel, partial fuel exhaustion, high-speed landings, pylon collision, moving targets, projectile lifetime/capacity, inherited-velocity aiming, pause, replay, training, death and mission ordering. A scripted pilot completes both missions with each slot without teleportation or injected damage. Human play feel still needs review.

CI additionally runs a Chromium software-WebGL check of real shaders, model/texture loading, drawing and UI controls. It compares fresh and optimized effect rendering pixel-for-pixel and verifies that idle frames stop drawing until invalidated. The paired CPU benchmark retains raw timings and upload counts without imposing noisy timing thresholds. See [VERIFICATION.md](VERIFICATION.md) for executed checks and limits. Fixed inputs replay identically in the tested JavaScript runtime; cross-browser bit-exactness and physical GPU performance are not claimed.

## GitHub Pages

The workflow validates PRs and uploads a static site artifact. On `main` it deploys the same package to GitHub Pages. In repository Settings → Pages, select **GitHub Actions** as the source if Pages is not already configured. This is static hosting; no paid backend is needed.

## Provenance and licences

- Original game code: the repository’s **Apache-2.0** licence.
- VANILLAJS: unmodified modules at `1f965f4e5b6669de0f954e3a39b11aa679e56720` (v1.0.0), Apache-2.0, with original NOTICE.
- [FPSJS v1.0.0](https://github.com/QSOLKCB/FPSJS/releases/tag/v1.0.0) supplies the optional bloom composite with its Apache-2.0 licence and NOTICE.
- [FOUNDRY v1.0.0](https://github.com/QSOLKCB/FOUNDRY/releases/tag/v1.0.0) supplies the Apache-2.0 level-of-detail policy adapted for the two flight pack meshes. The thresholds are 75 and 95 metres with a minimum of 16 simulation ticks between changes. This only affects rendering.
- LibreQuake: selected assets at `347cb27eba57f1965d7c884c2bfd2857b4cde71f`, BSD-3-Clause, with full COPYING and CREDITS. Models are converted with the included standard-library-only script; the Quake/FTE engine and QuakeC game code are not included.

[In-game credits](site/credits.html) list asset use and source links. This is an original momentum/jetpack shooter; it contains no Tribes assets or game code and is not an official Tribes or LibreQuake product.

## Next useful milestones

Tune movement and visibility from real play feedback, assess the three pilot roles and equipment balance, then build team/CTF rules. Multiplayer needs a separately designed authoritative server, prediction/reconciliation and measured latency testing; it is not obtained merely by adding WebSockets to this solo simulation.
