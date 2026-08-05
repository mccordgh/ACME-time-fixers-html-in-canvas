import { GameConstants } from '../constants/game-constants.js';

/*
 * Feature detection for Chrome's experimental HTML-in-Canvas API.
 * Stable surface (Chromium 147+, behind chrome://flags/#canvas-draw-element):
 *   - <canvas layoutsubtree>
 *   - ctx.drawElementImage(el, dx, dy) -> DOMMatrix
 *   - canvas.onpaint
 */
export function drawElementSupported() {
    return typeof CanvasRenderingContext2D !== 'undefined'
        && typeof CanvasRenderingContext2D.prototype.drawElementImage === 'function';
}

/*
 * Shared behaviour: stage scaling, DOM mounting, and per-frame POSITIONING of
 * view elements. Each visible entity's element is translated to (x,y) and given
 * a z-index reflecting draw order. Positioning happens during the game's rAF
 * tick; subclasses decide how (or whether) to composite the positioned DOM.
 */
class BaseRenderer {
    constructor({ stage, canvas, overlay }) {
        this.stage = stage;
        this.canvas = canvas;
        this.overlay = overlay;
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this._resize = this._resize.bind(this);
        window.addEventListener('resize', this._resize);
        this._resize();
    }

    _resize() {
        const scale = Math.min(
            window.innerWidth / GameConstants.GAME_WIDTH,
            window.innerHeight / GameConstants.GAME_HEIGHT,
        );

        document.documentElement.style.setProperty('--scale', String(scale));
        this.stage.style.position = 'absolute';
        this.stage.style.left = `${(window.innerWidth - GameConstants.GAME_WIDTH * scale) / 2}px`;
        this.stage.style.top = `${(window.innerHeight - GameConstants.GAME_HEIGHT * scale) / 2}px`;
    }

    mount(el) {
        this._parent().appendChild(el);
    }

    unmount(el) {
        if (el.parentNode) el.parentNode.removeChild(el);
    }

    clearViews() {
        this.canvas.replaceChildren();
        this.overlay.replaceChildren();
    }

    // Position every visible view in draw order. Setting transform is a no-op
    // when unchanged (so it only triggers a repaint when something moves), and
    // aligns the element's hit-testing box with where it's drawn. Element CSS
    // transforms are ignored by drawElementImage for *drawing* (dx,dy control
    // that) but still drive hit-testing/accessibility.
    renderEntities(entities) {
        // Stable sort by zLayer (then insertion order) so, e.g., an app icon
        // unlocked while a window is open still composites behind that window.
        const ordered = entities
            .map((e, i) => ({ e, i }))
            .filter(({ e }) => e.el && e.visible !== false)
            .sort((a, b) => (a.e.zLayer - b.e.zLayer) || (a.i - b.i))
            .map(({ e }) => e);

        for (let z = 0; z < ordered.length; z += 1) {
            const e = ordered[z];
            e.el.style.transform = `translate(${e.x}px, ${e.y}px)`;
            e.el.style.zIndex = String(z);
        }

        this.composite(ordered);
    }

    composite(_ordered) {}
}

/*
 * Real API path: view elements are DIRECT CHILDREN of the <canvas>. Compositing
 * happens in `onpaint` — which fires AFTER the browser has painted the
 * layoutsubtree children, so their cached paint records exist. (Calling
 * drawElementImage during rAF, before paint, throws "No cached paint record"
 * for anything added/changed that frame — including elements whose background
 * image only just finished loading.) onpaint also fires when an image loads or
 * a sprite frame changes, so late assets and animations redraw automatically.
 */
export class DrawElementRenderer extends BaseRenderer {
    constructor(opts) {
        super(opts);
        this.mode = 'draw-element';
        this._entities = [];
        this.canvas.onpaint = () => this._paint();
    }

    _parent() {
        return this.canvas;
    }

    // rAF records the ordered entity list; onpaint does the draw.
    composite(ordered) {
        this._entities = ordered;
    }

    _paint() {
        this.ctx.reset();
        for (let i = 0; i < this._entities.length; i += 1) {
            const e = this._entities[i];
            if (!e.el || e.visible === false) continue;
            try {
                this.ctx.drawElementImage(e.el, e.x, e.y);
            } catch (err) {
                // No cached paint record yet (just added / not painted). It will
                // be drawable on a later paint; skip it this time.
                if (!err || err.name !== 'InvalidStateError') throw err;
            }
        }
    }
}

/*
 * Fallback path (any Chromium): the identical, already-positioned view elements
 * live in an overlay layered over the (unused) canvas and render as ordinary
 * DOM — nothing to composite.
 */
export class DomFallbackRenderer extends BaseRenderer {
    constructor(opts) {
        super(opts);
        this.mode = 'dom-fallback';
        this.overlay.classList.add('active');
    }

    _parent() {
        return this.overlay;
    }
}

export function createRenderer(opts) {
    return drawElementSupported()
        ? new DrawElementRenderer(opts)
        : new DomFallbackRenderer(opts);
}
