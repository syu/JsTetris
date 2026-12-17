# Simplop

Simple yet fun. A falling-block puzzle game written in plain JavaScript and drawn on an HTML canvas.

## ▶ [Play online](https://syu.github.io/Simplop/)

https://syu.github.io/Simplop/

## Controls

| Key | Action |
|---|---|
| ↑ | Rotate |
| ← / → | Move left / right |
| ↓ | Move down |
| Space | Drop |
| D / B / R | Default / Blue / Random colors |
| 1 – 5 | Block style: Simple, Dark, Light, Round, Alternative |

On touch screens, use the board itself:

| Gesture | Action |
|---|---|
| Tap | Rotate |
| Drag left / right | Move left / right |
| Drag down | Move down |
| Quick swipe down | Drop |

## Shapes

Shapes have 3, 4 or 5 squares, and each size comes up equally often. The big ones leave gaps, the small ones help fill them.

## Speed

The game speeds up every 5 cleared lines, from speed 1 (1 row per second) up to speed 10 (about 10 rows per second). Press the speed number above the board to pick a speed yourself; the game keeps speeding up from there.

## Rounds

When the blocks reach the top, the round ends but the game doesn't: the next round starts with an empty board, keeps your cleared lines, and begins 2 speeds slower (never below 1). Reload the page to start from zero.

## Run locally

No build step is needed: clone the repo and open `index.html` in a browser.

You can also serve the folder with a local web server:

```bash
python -m http.server 8123
```

Then open http://localhost:8123/

## License

[MIT](LICENSE)
