# Online Multiplayer Backup

These files were archived intact before converting **Legendary States** into a 100% offline single-player paid release:

- `online_backup/server.ts` — Express + WebSocket (`/ws`) multiplayer, rooms, matchmaking, clans, friends, DMs, and leaderboard backend.
- `online_backup/src/multiplayer.ts` — `RealtimeMultiplayerManager` (`mpClient`), WebSocket protocol, WebRTC voice chat, room/matchmaking/clan/leaderboard types.
- `online_backup/src/SocialHub.tsx` — Online player directory, friend requests, private DMs, and room invite UI.
- `online_backup/render.yaml` & `online_backup/.node-version` — Render.com deployment config.
- `online_backup/.env.example` — `VITE_SERVER_URL` and `VITE_WS_URL` reference.

`online_backup/` is excluded from TypeScript compilation (`tsconfig.json`) and never bundled by Vite.
If you later decide to build an online edition, these files provide the reusable server and client architecture.
