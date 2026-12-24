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

The Barlow Condensed fonts are distributed under the SIL Open Font License in `lib/type/Barlow-LICENSE.txt`.
The six previews in `lib/circuits/` are captures from the game. Keep their numeric order aligned with TRACKS.

## Rendering

- `art-direction.js` and `coachwork.js` build the vehicle geometry, wheel detail and paint graphics. Nearby vehicles use detailed wheels. Distant vehicles switch to a lighter mesh.
- `districts.js` builds the six circuits' scenery. Repeated props use instanced meshes. The cable cars at Neela Pass follow race time, so they stop when a solo race is paused.
- `velocity.js` drives camera response, peripheral streaks and exhaust effects from the existing race simulation. With reduced motion enabled before loading, dynamic field of view, boost jets, peripheral blur and camera shake are suppressed. Drift charging and boost still work.
- When changing the modules or circuit images, update the offline asset list as needed and bump the cache name in `sw.js`. To verify, load the game online once, reload offline and start a race.
