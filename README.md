# Embervale

An original, small fantasy adventure inspired by classic browser RPGs. Explore, gather logs, ore, and fish, fight slimes, earn coins, complete quests, and grow four skills. Progress saves locally in your browser.

## Play locally

Open `index.html` in a browser, or serve this directory with `python3 -m http.server 8000` and visit `http://localhost:8000`.

Use WASD, arrow keys, map clicks, or the touch controls to move. Click a tree, rock, fish, slime, or trader to interact. Press H to drink a health potion. The trader sells bronze and iron swords; equip owned swords from the Bag panel to increase combat damage. Fishing spots are in Stillwater Pond.

## Deploy on GitHub Pages

The repository includes `.github/workflows/pages.yml`, which publishes the static site on pushes to `main`. In GitHub repository settings, open **Pages** and choose **GitHub Actions** as the build and deployment source. The game will appear at `https://dha62294.github.io/runescape-game/` once the deployment completes.

There are no build dependencies or credentials. The Google Font is optional; the game remains playable if it cannot load.
