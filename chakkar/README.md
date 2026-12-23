# Chakkar

An original combat racer for iPhone and Mac. One static file, no build step.
Separate from the inventory app: it is deployed as its own Vercel project with `chakkar/` as the root directory.

Online races connect players directly (WebRTC) and use the public PeerJS server to find each other.
When a direct link is blocked or drops, race data goes through a Supabase Realtime relay instead. The relay stores nothing, and the key in the page is a public client key.
