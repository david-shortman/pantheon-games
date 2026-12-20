# Pantheon Games

**Play it: https://david-shortman.github.io/pantheon-games/** (best in Chrome on a computer; the first chess move waits for a 96 MB engine download)

Party minigame hub. SPIN lets a 3D wheel pick the game, or pick one with the buttons below it. Then choose Easy, Medium or Hard: Medium starts by itself after 10 seconds (`AUTO` in src/main.js).

    npm install   # first time only
    npm start     # opens http://localhost:5199, works offline

Controllers: plug in and press a button. Stick or d-pad moves, A (or the bottom button) chooses, B goes back, + pauses. In chess, L and R hop between pieces or moves. On the mountain, A also jumps and B ducks. `npm start` runs tools/pad/wake.swift, which a Switch 2 Pro Controller needs over USB. Wireless Switch 2 Pro (Chrome only, since macOS cannot pair it): click **Connect controller** on the main menu, hold the controller's sync button until the lights sweep, and pick it from Chrome's list (src/ble-pad.js).

**Roll it!** Shout "roll it" on the main menu (or press `R`, or X on a controller, at any time) and a marble d24 comes through the roof with a fair roll for the game on your table. Listening needs `npm start` on a computer that has the Parakeet model [Handy](https://handy.computer) downloads (parakeet-unified-en-0.6b; or point `PANTHEON_VOICE_MODEL` at another [transcribe.cpp](https://github.com/handy-computer/transcribe.cpp) model). Handy itself need not be running. Sound is transcribed on that computer, in memory, and never saved (tools/voice-server.js). The die is src/d24.js, the show is src/roller.js.

**Play by voice.** On the home screen, shout "spin", "roll it" or a game's name; then a level ("baby", "easy", "medium", "hard") or "go". In a game, "pause", then "keep playing" or "leave". In chess say "knight to F3" or "G1 to F3"; in Sisyphus "left, right, jump, slide"; in Minotaur "up, down, left, right". The words each game knows are in src/spoken.js, the listening is src/voice.js, and `node tools/voice-test.mjs <folder>` measures how well they are heard.

**Levels.** Baby, Easy, Medium and Hard. Baby is a nursery (src/nursery.js) where nobody can lose: chess shows the winning move, nothing in the run knocks you flat, and the Minotaur hunts gummy bears with no clock.

`Esc` pauses any game and asks before leaving.

Host shortcuts (not shown on screen): `F` full screen, `M` mute, `V` overhead view, `Shift+Q` abandon and go back to the wheel, `Shift+E` (or L and R together) set off this game's surprise.

Two games in three have a surprise (`CHANCE` in src/main.js): a cat on the chessboard, a fault in the arcade machine, or Athena's owls. Prompts are in src/qte.js. One in two (`VENUS`) has Aphrodite walk by while your eyes wander (src/aphrodite.js): `Shift+A`, or ZL and ZR together.

- Add a game: an entry in `GAMES` (src/wheel.js) and its start function in `games` (src/main.js).
- Transitions: src/portal.js (the hole in the dais that shows the mountain live), `Wheel.sink`/`rise`, and `Arcade.arrive`.
- Sisyphus run: src/sisyphus.js (story, course, limb physics) and src/sisyphus-cast.js (characters, boulder, obstacles). Length, speed and jump are constants at the top; the obstacle mix is in `course()`. `tools/run-bot.js` plays random courses to prove they can be beaten.
- Minotaur: src/minotaur.js (the 288x200 game; difficulty is `TUNE` and `TIME` at the top), src/minotaur-sprites.js (every sprite as hand-typed pixels, see them at /tools/sprite-sheet.html) and src/arcade.js (marble cabinet, coin, screen shader, chiptune). `tools/mino-bot.js` plays random games to measure difficulty.
- Chess clock: `LIMITS` in src/main.js (1, 2, 3, 3 minutes by mate depth). Missing the move count starts overtime: 1.3x clock and a closer camera.
- Setting: the Parthenon-style hall, galleries and colossal Athena are in src/hall.js; the chalk floor, owls and lectern are in src/academy.js.
- Chess boards: `src/positions.json`, made by `tools/generate.js` then `tools/curate.js`, which checks every Black reply to prove each mate.
- Engine: Stockfish 19, full build, up to 8 threads, Skill Level 20. On GitHub Pages, public/isolate.js supplies the headers it needs.
- Minotaur game feel: `steer` and `aim` in src/minotaur.js. `tools/feel.js` measures how often he obeys sloppy, human-timed stick movement; `game.log` records every real press and how long it took to act.
- Levels look different as well as playing differently: src/sisyphus-looks.js (mountain), src/hall-looks.js (hall and chess sets), `THEMES` in src/minotaur.js (maze).
- Publishing: every push to `main` builds and deploys through .github/workflows/pages.yml.

## Credits

- Chess engine: [Stockfish](https://stockfishchess.org) 19, through [stockfish.js](https://github.com/nmrugg/stockfish.js), GPL-3.0. Unmodified, installed from npm, and run as a separate worker.
- Statue: "The Varvakeion Athena at The National Archaeological Museum of Athens", Scan the World, https://zenodo.org/records/21375907, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Simplified and painted; `public/athena.bin` is shared under the same licence, so no commercial use. Rebuild it with `node tools/bake-athena.js scan.glb`.
