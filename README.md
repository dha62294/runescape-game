# Embervale

An original, small fantasy adventure inspired by classic browser RPGs. Explore, gather logs, ore, and fish, fight slimes, cave bats, goblins, and skeletons, cast spells, earn coins, complete quests, and grow five skills. Progress saves locally in your browser.

## Play locally

Open `index.html` in a browser, or serve this directory with `python3 -m http.server 8000` and visit `http://localhost:8000`.

On your first visit, enter your adventurer's name before setting out. Use WASD, arrow keys, map clicks, or the touch controls to move. Click a tree, rock, fish, monster, or trader to interact. Slimes, cave bats, goblins, and skeletons roam the wilds and each has its own health, damage, respawn time, and coin reward. Open the **Magic** tab to cast Fire Bolt, Frost Bolt, or Mend: spells use recharging mana, keys **1**/**2**/**3** cast them, and **Arm** (or **Q**) lets you click a monster to cast from range. Click the village shih tzus — white Louie, light black China, and black Ripley — to hear them bark. Press H to drink a health potion. The trader sells bronze and iron swords; equip owned swords from the Bag panel to increase combat damage. Fishing spots are in Stillwater Pond.

## Deploy on GitHub Pages

The repository includes `.github/workflows/pages.yml`, which publishes the static site on pushes to `main`. In GitHub repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source. The game will appear at `https://dha62294.github.io/runescape-game/` once the deployment completes.

There are no build dependencies or credentials. The Google Font is optional; the game remains playable if it cannot load.

## Shared world on Render

`server.js` hosts the game and syncs the shared world over WebSockets. Open the **Render deployment URL** to play with other people on the same server. The world panel (🌐) shows connection status and player count. The server owns the state of trees, ore, fishing spots, and all monsters (slimes, bats, goblins, skeletons), so cutting a tree, mining ore, catching a fish, striking a creature, or defeating it is reflected for everyone on that server. Spell casts and their damage are server-authoritative too, so Fire Bolt, Frost Bolt, and Mend appear for everyone. Weapon swings, tool swings, healing, reward effects, and shih tzu barks are relayed as well, so you can see and hear other players act as well as move and wield their equipped sword. The chat box sends messages to everyone on the server and shows a speech bubble over the speaker. Inventory, skills, quests, mana, and health remain local to each browser.

To deploy:

1. Sign in to Render and create a **Blueprint** from this GitHub repository. Render reads `render.yaml` and creates the `embervale-world` Node web service on its free plan. Review the plan and service settings before confirming.
2. Wait for the Render health check to pass, then open the service URL. Share that URL with other players.
3. To use the GitHub Pages version instead, open its 🌐 world panel and enter the Render service URL. The game saves that address in the browser and reconnects automatically.

No keys or environment variables are required. Render free services can take time to wake after inactivity. A server restart briefly disconnects players; their local progress is unaffected. Run the shared world locally with `npm ci`, `npm start`, then open `http://localhost:3001/` in two browser windows. `PORT` can override the port.
