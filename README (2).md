# Galaxy web player

The browser version of Galaxy, a music player I build. It runs at https://galaxywebplayer.pages.dev/

It plays music and videos from YouTube by video ID, shows word-by-word synced lyrics, and includes radio, podcasts, playlists and offline downloads.

## What it uses

- YouTube for playback
- LRCLIB for synced lyrics
- iTunes Search API for artwork and track metadata
- radio-browser and public radio streams for live radio
- Supabase for accounts and the synced library
- Inter and IBM Plex Sans Arabic, bundled in `fonts/`

## Files

- `index.html` - the app shell and UI
- `player.css`, `player.js` - the player and lyrics
- `account.js` - sign-in and account screens
- `sw.js`, `manifest.webmanifest` - offline shell and install support
- `icons/`, `og-image.png`, `fonts/` - assets

## Note on keys

The Supabase key in `index.html` is the publishable key, the same one the live site sends to every visitor. It is not a secret key.
