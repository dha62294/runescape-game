# Embervale

An original, small fantasy adventure inspired by classic browser RPGs. Explore, gather logs, ore, and fish, fight slimes, cave bats, goblins, and skeletons, cast spells, earn coins, complete quests, and grow eight skills, including Smithing, Cooking, Health, and Magic. When served by `server.js` with Supabase configured, progress saves to Supabase and falls back to browser storage when the cloud is unavailable.

## Project structure

The JavaScript is split into small classic scripts so the static site works without a build step:

- `js/shared/world-state/`: shared map, spawn, skill, spell, and appearance rules used by the browser and server
- `js/network/`: shared-world WebSocket client
- `js/art/`: terrain, resources, buildings, creatures, characters, dogs, and shared canvas helpers
- `js/game/`: game tables, saved-state model, audio, XP helpers, routing, and main game loop
- `server/`: Node HTTP, auth, progress save, economy, WebSocket, and socket modules; `server.js` is the small entry point

## Play locally

Open `index.html` in a browser, or serve this directory with `python3 -m http.server 8000` and visit `http://localhost:8000`.

On your first visit, enter your adventurer's name before setting out. Use WASD, arrow keys, map clicks, or the touch controls to move. Click a tree, rock, fish, monster, or trader to interact. Slimes, cave bats, goblins, and skeletons roam the wilds and each has its own health, damage, respawn time, and coin reward. Follow the road east and click the physical cave entrance at the edge of the village to enter the **Deep Mine**, a separate cave area with old rail tracks, coal, silver, gold, and gem rocks, plus cave spiders, rock beetles, and mine ghosts. At the bottom of the mine, an iron gate seals the chamber of the **Deep Warden** boss (280 HP, 120 coins, 90 combat XP); finish and claim the trader's quest **The Sealed Deep** (mine 2 gold ore, 80 coins) to unlock the gate. The cave is dark around the edges, and the light around your character shows nearby tiles. Click the mine exit arch to return to Oakmeadow. A mining quest, **Deep Down**, asks for 3 silver ore. You start in Oakmeadow Village, with five shops and a forge around the village: Sell shop, Barber shop, Food shop, Tool shop, Fishing shop beside the pond, and the Forge. Step onto either stone square in front of a shop door (or click the shop) to enter. The barber changes hair style, hair color (10 styles), and beard (8 styles) with a live preview, the forge makes swords and armor from smelted ingots, the tool shop sells axes and pickaxes, the fishing shop sells fishing rods, the food shop sells and serves food and potions, and the sell shop buys logs, ore, and fish. Trees and rocks take several swings to harvest. You start with a worn axe, a worn pickaxe, and a worn rod; better tools finish trees and rocks in fewer swings, and better rods catch fish faster. The village pond yields fresh fish. Click a fishing spot once to cast; your line stays out and catches fish until the spot moves or you walk away. Fishing spots move around the pond and deep pool every few seconds. The deep pool south-east of the village requires a sturdy or steel rod and yields silver trout, which sell for more coins and cook into filling meals. At the cooking range, choose an amount and press Make; each fish or trout takes 1.8 seconds to cook. Equip owned tools and rods from the Bag panel. Map edges show arrows for area exits (currently the whole map is one area, so they show "No path"). Open the **Bag** tab to equip armor. Open the **Magic** tab to cast Fire Bolt, Frost Bolt, or Mend: spells use recharging mana, keys **1**/**2**/**3** cast them, and **Arm** (or **Q**) lets you click a monster to cast from range. Click the village shih tzus — white Louie, light black China, and black Ripley — to walk up and hear them bark. Press H to drink a health potion. You cannot buy weapons or armor. Copper and tin rocks on the ridge smelt into bronze ingots; iron ore and coal smelt into iron or steel ingots; silver ore smelts into silver ingots. At the furnace, choose an amount and press Make; each ingot takes 1.8 seconds to smelt, and smelting keeps going if you close the window. Forge bronze, iron, and steel swords and leather, iron, steel, and anti-dragon armor at the anvil or Forge building. Equip owned gear from the Bag panel. Each armor tier reduces more damage, and the barber and Bag previews show the full outfit. Swords increase combat damage and armor reduces damage you take. Each action shows an XP drop and fills the XP tracker at the top of the map with the trained skill and progress to the next level. Taking damage trains your Health skill, and each Health level raises your maximum health. Each Magic level raises your maximum mana. Fishing spots are in Stillwater Pond and the deep pool.

## Deploy on GitHub Pages

The repository includes `.github/workflows/pages.yml`, which publishes the static site on pushes to `main`. In GitHub repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source. The game will appear at `https://dha62294.github.io/runescape-game/` once the deployment completes.

There are no build dependencies. The Google Font is optional; the game remains playable if it cannot load. The static GitHub Pages version saves progress in the browser only, because it has no server for cloud saves.

## Shared world on Render

`server.js` hosts the game and syncs the shared world over WebSockets. Open the **Render deployment URL** to play with other people on the same server. The world panel (🌐) shows connection status and player count. The server owns the state of trees, ore, mine rocks, fishing spots, and all monsters (slimes, bats, goblins, skeletons, cave spiders, rock beetles, mine ghosts), so cutting a tree, mining, catching a fish, striking a creature, or defeating it is reflected for everyone on that server. Spell casts and their damage are server-authoritative too, so Fire Bolt, Frost Bolt, and Mend appear for everyone. Weapon swings, tool swings, healing, reward effects, and shih tzu barks are relayed as well, so you can see and hear other players act as well as move and wield their equipped sword. The chat box sends messages to everyone on the server and shows a speech bubble over the speaker. Player progress is also owned by the game server. When a signed-in player connects, the server loads their saved health, mana, coins, inventory, skills, quests, gear, hair, beard, spell loadout, and position. Gathering, fighting, spells, food and potions, shop purchases and sales, smelting, forging, cooking, quest claims, equipment changes, barber changes, and the new-adventure reset are checked and applied on the server, then saved to Supabase. If the world server is unavailable, the game falls back to local browser saves and the HTTP save endpoints.

To deploy:

1. Sign in to Render and create a **Blueprint** from this GitHub repository. Render reads `render.yaml` and creates the `embervale-world` Node web service on its free plan. Review the plan and service settings before confirming.
2. Wait for the Render health check to pass, then open the service URL. Share that URL with other players.
3. To use the GitHub Pages version instead, open its 🌐 world panel and enter the Render service URL. The game saves that address in the browser and reconnects automatically.

## Cloud saves with Supabase

`server.js` saves each player's full progress to Supabase Postgres, both from the shared world server and through the private fallback endpoints (`GET /api/progress?key=...` and `POST /api/progress`). The browser never receives a database key. Progress includes position, health, mana, coins, inventory, skills, quests, kills, resource timers, weapons, armor, hair, and spell state. Local browser storage stays as an offline fallback.

Players must sign in before play. Create a username and password account from the **Sign in** button in the top bar or the login dialog shown at start. The server hashes passwords with salted scrypt and stores only the hash in `public.player_accounts`. Login sessions use random tokens; only a SHA-256 hash of each token is stored in `public.player_sessions`, and the browser holds the token in an HttpOnly cookie. Only one login is active for an account at a time: signing in again on another browser ends the old session and disconnects the old game client. After 5 failed login attempts for the same username and IP address, login is blocked for 10 minutes. Logged-in progress is saved under the account, so it loads after login on another browser.

1. Create a project at [supabase.com](https://supabase.com/dashboard).
2. Open the **SQL Editor**, create a new query, paste [supabase/schema.sql](supabase/schema.sql), and run it. This creates `public.player_progress`, `public.player_accounts`, and `public.player_sessions` with row level security enabled and no public policies.
3. Open **Project Settings → API** and copy the **Project URL** and the **Secret Key** (the `service_role` key in older projects). Keep this secret key on the server only. The publishable key is not needed.
4. Set these environment variables on the game server (`server.js`), in Render's service environment, and in Freebuff under **Settings → Project settings → Secrets** for local commands:
   - `SUPABASE_URL` — your Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — your service role key
5. Restart the server. The health check at `/health` reports `"supabase":true` when the keys are loaded. The footer in the game shows whether progress saved to Supabase or only in the browser.

The Render blueprint declares both variables with `sync: false`, so Render asks for them when you create the Blueprint. Without these variables the game still runs and saves locally in the browser. Render free services can take time to wake after inactivity. A server restart briefly disconnects players; their cloud progress stays in Supabase. Run the shared world locally with `npm ci`, `npm start`, then open `http://localhost:3001/` in two browser windows. `PORT` can override the port.
