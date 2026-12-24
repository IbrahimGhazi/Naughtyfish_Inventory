# Chakkar

An original combat racer for iPhone and Mac. Static files, no build step; it installs as an app and opens offline.
Separate from the inventory app: it is deployed as its own Vercel project with `chakkar/` as the root directory.

Online races connect players directly (WebRTC) and use the public PeerJS server to find each other.
When a direct link is blocked or drops, race data goes through a Supabase Realtime relay instead. The relay stores nothing, and the key in the page is a public client key.
Voice chat uses direct WebRTC calls between players, with short audio clips over the same relay when a call is blocked. Nothing is recorded.

`lib/` holds three.js 0.180.0 and PeerJS 1.5.5 (both MIT). When updating them, change the cache name in `sw.js`.

## Local preview

In the `chakkar` directory, run `python3 -m http.server 8765 --bind 127.0.0.1` and open **http://127.0.0.1:8765/**.
The page uses ES modules and absolute asset paths, so it needs an HTTP server with this folder as its root.

- Quick Race starts with the selected car and circuit. Drag the car to inspect it, or use Garage to change paint.
- Select the circuit tile to change tracks. Race Setup changes the lap count, bot count and difficulty.
- Personal bests are stored locally for each circuit and lap count. Results from different vehicles and opponents share the same record.
- Use the gear for driver name, controls, audio, graphics and help. Multiplayer opens the hosting and invite controls.
- Turn on **Show FPS** in settings or the pause menu to see the recent frame rate during a race. Automatic graphics reduces rendering work when frames consistently run late.
- Leaving the app or losing the graphics context pauses a solo race. Once the picture returns, tap **Keep racing** to resume. If the browser cannot restore graphics, **Reload to menu** ends the race. Online opponents keep racing during interruptions.

The Barlow Condensed fonts are distributed under the SIL Open Font License in `lib/type/Barlow-LICENSE.txt`.
The six previews in `lib/circuits/` are captures from the game. Keep their numeric order aligned with TRACKS.

## Rendering

- `art-direction.js`, `coachwork.js` and `detail.js` build the vehicle geometry, wheel detail and paint graphics. Distant vehicles share the body buffers and draw fewer fittings. Nearby wheels include drilled rotors and individual spokes.
- `districts.js` and `terrain.js` build the scenery for six circuits. Repeated props use instanced meshes. The cable cars at Neela Pass follow race time, so they stop when a solo race is paused.
- `velocity.js` drives camera response, peripheral streaks and exhaust effects from the existing race simulation. With reduced motion enabled before loading, dynamic field of view, boost jets, peripheral blur and camera shake are suppressed. Drift charging and boost still work.
- `camera.js` fades rivals that block the camera and controls the light on the ground during braking and boost.
- `instruments.js` animates the speedometer and tracks lap times from the race clock.
- When changing the modules or circuit images, update the offline asset list as needed and bump the cache name in `sw.js`. To verify, load the game online once, reload offline and start a race.

## Checks

Run `node --test tests/*.test.mjs` with Node.js 22.7 or later to check camera clearance, light visibility and race timing. In a browser, also check a close pursuit with the truck on Sahil Nights, a charged drift with reduced motion enabled and the race results on a short landscape display.

With the local preview running and Playwright and its WebKit browser installed, run `node tests/standalone.mjs`. It simulates a Home Screen launch at phone and tablet sizes, rotates the viewport, sends page lifecycle events and forces two WebGL interruptions per race. It checks that the race stays paused until you resume and that the restored scene has visible detail. Use a physical device for sustained frame rates and OS memory pressure.
