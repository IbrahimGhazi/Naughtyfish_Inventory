# Chakkar

An original combat racer for iPhone and Mac. Static files, no build step; it installs as an app and opens offline.
Separate from the inventory app: it is deployed as its own Vercel project with `chakkar/` as the root directory.

Online races connect players directly (WebRTC) and use the public PeerJS server to find each other.
When a direct link is blocked or drops, race data goes through a Supabase Realtime relay instead. The relay stores nothing, and the key in the page is a public client key.
Voice chat uses direct WebRTC calls between players, with short audio clips over the same relay when a call is blocked. Nothing is recorded.

`lib/` holds three.js 0.180.0 and PeerJS 1.5.5 (both MIT). When updating them, change the cache name in `sw.js`.
