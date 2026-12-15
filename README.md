# Mirror Meadow — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dai-lizhi/mirror-meadow-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/dai-lizhi/mirror-meadow-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![Referral](https://make.fun/badge/referral/x88ww8ma)](https://make.fun/r/x88ww8ma)

A complete, original **spot-the-difference game** for the make.fun bounty
**best-spot-the-difference-game-20261215-0400** ("Make the best spot the
difference game"). Vanilla JavaScript, no libraries, no network — every
file the page loads lives under `game/`, all four pictures are painted from
canvas primitives in code, and every sound is synthesized with WebAudio.

Two near-identical pictures sit side by side — **ORIGINAL** and **TWIN** —
with a big counter of how many differences remain. Click either picture
where they differ: found differences get a green ring and check on *both*
pictures, the counter and progress dots tick down, and a combo multiplier
rewards quick streaks. Wrong clicks cost 50 points and 5 seconds; hints
are limited and pulse a ring around one hiding difference.

## The four scenes (37 differences)

1. **Harbor Dawn** — 8 differences: a recoloured sun, a vanished cloud,
   a missing gull, lighthouse stripes, a cottage roof, an orange sail,
   a window gone dark, a green buoy.
2. **Paper Garden** — 9 differences: pagoda and stone-lantern light,
   white blossom, a vanished butterfly, taller bamboo, a shifted
   stepping stone, a blue koi, purple tulips, a hatless frog.
3. **Night Market** — 10 differences: moon phase, a popped balloon,
   missing bunting, a dead string light, blue awning stripes, a moon
   sign, a teal parasol, green apples, a grey cat, a teal lantern.
4. **Aurora Observatory** — 10 differences: moon phase, a missing star,
   violet aurora, a lit dome slit, an orange telescope, a dark cabin
   window, a bauble instead of a pine-top star, snowman earmuffs, a
   teal gift, a scarf-less fox.

Each scene has its own countdown; clearing one banks a time bonus and
unlocks the next. Finish all four for a final score and a grade from
**S · Eagle Eye** down to **D · Happy Wanderer**. Best score and unlocked
scenes are saved locally.

## Play it

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse: click either picture to guess, or use the Hint / Pause / Restart
buttons. Keyboard: arrow keys (or WASD) move the crosshair, Tab switches
picture, Enter/Space guesses, H hint, P pause, R restart, M mute, 1–4
pick a scene from the menu.

## Layout

- `game/index.html`, `game/style.css` — page and letterbox chrome
- `game/src/data.js` — the four levels and every difference circle
- `game/src/scenes.js` — the four scene painters (original + altered twin)
- `game/src/main.js` — game state, HUD, markers, input, screenshot poses
- `game/src/sounds.js` — WebAudio-synthesized effects
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via `vendor/makefun-game.ts`)
- `screenshots/` — four real renders, one mid-game pose per scene
  (`?shot=harbor|garden|market|aurora`), each 1280×480

MIT licensed. Built for the make.fun bounty above; see the badges for the
live rank and reward.
