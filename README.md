# ⚔ Cambria Tracker

Player intelligence tracker for **Cambria: First Landing** (Duel Arena).

## What it does

- Search any player by in-game name
- Shows ELO rating, duel stats (W/L, win rate, streak)
- Excalibur wins + total ETH earned
- All Islands leaderboard positions (Cooking, Crafting, Smelting, Farming, Fishing, Mining, Gathering)
- Top staker rank
- Player database grows over time with every Sync

## How to use (Bookmarklet)

The tracker runs **inside the game** as a sidebar — no server needed.

1. Go to [lobby.cambria.gg](https://lobby.cambria.gg) and log in
2. Open DevTools → **Console** tab (`F12`)
3. Paste the contents of `bookmarklet.js` and press Enter
4. The tracker opens as a sidebar on the right
5. Click **Sync** to load leaderboards, then search any player

> Re-run the script anytime to open/close the tracker. Player database is saved in localStorage.

## Files

| File | Description |
|------|-------------|
| `bookmarklet.js` | Inject into lobby.cambria.gg console |
| `index.html` | Standalone page (requires active Cambria session in same browser) |
| `server.js` | Node.js proxy server (for hosted deployment) |
| `package.json` | Node config |
| `Dockerfile` | For container deployment |

## Deploy (optional server)

```bash
node server.js
# → http://localhost:3000
```

Deploy to Railway / Render — `render.yaml` included.

## Data sources

All data from `lobby-api.cambria.gg` — public leaderboards, no private data.
