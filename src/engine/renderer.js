import { GameConstants } from '../constants/game-constants.js';

/*
 * Feature detection for Chrome's experimental HTML-in-Canvas API.
 * Stable surface (Chromium 147+, behind chrome://flags/#canvas-draw-element):
 *   - <canvas layoutsubtree>
 *   - ctx.drawElementImage(el, dx, dy) -> DOMMatrix
 *   - canvas.onpaint
 * We probe the method on the 2D prototype.
 */
export function drawElementSupported() {
    return typeof CanvasRenderingContext2D !== 'undefined'
        && typeof CanvasRenderingContext2D.prototype.drawElementImage === 'function';
}

/*
 * Shared behaviour: owns the stage scaling, the canvas + overlay, and the
 * common per-view positioning. Subclasses differ only in WHERE view elements
 * live (canvas children vs overlay) and HOW a frame is composited.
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

    // Attach a freshly created view element to the DOM.
    mount(el) {
        this._parent().appendChild(el);
    }

    unmount(el) {
        if (el.parentNode) {
            el.parentNode.removeChild(el);
        }
    }

    // Remove every mounted view element (used when swapping worlds so a
    // previous world's DOM does not linger over the new one).
    clearViews() {
        this.canvas.replaceChildren();
        this.overlay.replaceChildren();
    }

    // Composite all visible views (entities exposing `.el`) in array order,
    // which is also z-order (later = on top), matching the original renderer.
    renderEntities(entities) {
        this.beginFrame();

        let z = 0;
        for (let i = 0; i < entities.length; i += 1) {
            const entity = entities[i];
            if (entity.el && entity.visible !== false) {
                entity.el.style.zIndex = String(z);
                this.drawView(entity);
                z += 1;
            }
        }

        this.endFrame();
    }
}

/*
 * Real API path: view elements are DIRECT CHILDREN of the <canvas> and drawn
 * with drawElementImage(). The returned DOMMatrix is written back to the
 * element's transform so its live hit-testing/accessibility box lines up with
 * the composited pixels.
 */
export class DrawElementRenderer extends BaseRenderer {
    constructor(opts) {
        super(opts);
        this.mode = 'draw-element';
    }

    _parent() {
        return this.canvas;
    }

    beginFrame() {
        this.ctx.reset();
    }

    drawView(entity) {
        const matrix = this.ctx.drawElementImage(entity.el, entity.x, entity.y);
        entity.el.style.transform = matrix.toString();
    }

    endFrame() {
        /* nothing extra */
    }
}

/*
 * Fallback path (any Chromium): the identical view elements live in an overlay
 * layered over the (unused) canvas and are positioned with a plain translate.
 * Fully interactive as ordinary DOM.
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

    beginFrame() {
        /* canvas stays black behind the overlay; nothing to clear */
    }

    drawView(entity) {
        entity.el.style.transform = `translate(${entity.x}px, ${entity.y}px)`;
    }

    endFrame() {
        /* nothing extra */
    }
}

export function createRenderer(opts) {
    return drawElementSupported()
        ? new DrawElementRenderer(opts)
        : new DomFallbackRenderer(opts);
}
