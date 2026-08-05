# ACME Time Fixers — HTML-in-Canvas port

A port of the Gamedev.js 2020 jam game **ACME Time Fixers** (originally a fully
procedural HTML5-canvas game) to Chrome's experimental **HTML-in-Canvas** API.

Instead of drawing the fake desktop OS "via all code", every OS/app surface is
authored as real **HTML/CSS** and composited into a `<canvas>` with
`ctx.drawElementImage()`. The DOM elements stay live and interactive, so clicks,
focus and accessibility work for free.

* Original game: https://mccordinator.itch.io/acme-time-fixers
* API: https://developer.chrome.com/blog/html-in-canvas-origin-trial

## Running

ES modules + image/audio assets must be served over HTTP (not `file://`):

```bash
npx serve
```

…or any static server (e.g. `python -m http.server`), then open the printed URL.

## HTML-in-Canvas (the experimental part)

The stable API surface used here (Chromium 147+):

| Piece | Use |
| --- | --- |
| `<canvas layoutsubtree>` | opts the canvas's direct-child elements into layout + hit-testing |
| `ctx.drawElementImage(el, x, y)` | draws a child element into the canvas; returns a `DOMMatrix` |
| `el.style.transform = matrix` | keeps the element's hit-testing box aligned with the drawn pixels |

To see the real path, use **Chrome Canary** or **Brave**, enable
`chrome://flags/#canvas-draw-element`, and relaunch.

### Fallback mode

The API is flag-gated, so most browsers won't have it. The game detects this
(`'drawElementImage' in CanvasRenderingContext2D.prototype`) and falls back to a
**DOM renderer**: the *same* view elements are placed in an overlay over the
canvas and positioned with a plain `translate()`. The game is fully playable
either way — only the compositing step differs. A banner explains the mode.

## Architecture

```
src/
  main.js                 entry: feature-detect, build renderer, run
  constants/              ported GameConstants
  engine/
    renderer.js           DrawElementRenderer + DomFallbackRenderer (+ detect)
    entity.js             base view (owns a DOM element)
    entity-manager.js     holds/ticks entities, delegates compositing
    assets.js             sprite-sheet -> CSS background-position + Animation
    game.js               fixed-timestep loop
    manager-handler.js    DI container
    state-manager.js      state + game-state
  sound/sound-manager.js  HTMLAudio channels (music/sfx)
  worlds/                 start-menu-world, world-one (state machine)
  entities/               computer-screen + apps, radio, telephone, dialogue, …
  content/                email copy
public/resources, public/music   copied art + audio
```

Each entity subclass owns an HTML view and wires native DOM listeners (replacing
the original spatial-grid mouse system). Sprite-sheet frames are shown by
stepping a CSS `background-position` using the ported `Animation` timing.

## Credits (original game)

Matthew McCord — Programming, Sound, Game Design, Art · Addison Craik — Art,
Programming · Keith Davis — Narrative, Game Design.
