import { AppIcon } from '../app-icon.js';
import { Entity } from '../../../engine/entity.js';
import { GameConstants } from '../../../constants/game-constants.js';

/*
 * Generic windowed app: an AppIcon that opens a simple window with arbitrary
 * HTML content. Used directly by the js13k easter-egg apps and extended by the
 * fuller apps (Footage, Settings, Code Man).
 */
export class BasicApp extends AppIcon {
    constructor(handler, name, { title, bodyHtml } = {}) {
        super(handler, name);
        this.title = title || name;
        this.bodyHtml = bodyHtml || `<div class="app-basic__content">${name}</div>`;
    }

    appLoaded() {
        this.window = this.handler.getEntityManager().addEntity(
            new BasicWindow(this.handler, this.title, this.renderBody(), () => this._onClose()),
        );
    }

    // Subclasses override to build dynamic content and wire listeners post-mount.
    renderBody() {
        return this.bodyHtml;
    }

    // Subclasses override to wire listeners once the window body is in the DOM.
    onWindowMounted(_bodyEl, _window) {}

    _onClose() {
        this.getComputer().activeAppName = null;
        this.window = null;
    }
}

export class BasicWindow extends Entity {
    constructor(handler, title, bodyHtml, onClose, opts = {}) {
        super(handler, 0, 0);
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 3; // app windows sit above desktop icons
        this.onClose = onClose;

        const w = opts.width || 640;
        const h = opts.height || 520;
        const left = Math.round((GameConstants.GAME_WIDTH - w) / 2);
        const top = Math.round((GameConstants.GAME_HEIGHT - h) / 2);

        const el = this.createEl('div', 'view');
        el.style.width = `${GameConstants.GAME_WIDTH}px`;
        el.style.height = `${GameConstants.GAME_HEIGHT}px`;
        el.innerHTML = `
            <div class="dialogue-scrim" style="position:absolute;left:0;top:0;"></div>
            <div class="window" style="position:absolute;left:${left}px;top:${top}px;width:${w}px;height:${h}px;">
                <div class="window__titlebar">
                    <span>${title}</span>
                    <button type="button" class="window__close" aria-label="Close">✕</button>
                </div>
                <div class="window__body">${bodyHtml}</div>
            </div>`;

        this.bodyEl = el.querySelector('.window__body');
        el.querySelector('.window__close').addEventListener('click', () => this.close());
    }

    close() {
        this.onClose();
        this.destroySelf();
    }
}
