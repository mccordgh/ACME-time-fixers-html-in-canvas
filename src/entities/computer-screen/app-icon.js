import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';
import { Animation, Icons, LoadingSheets } from '../../engine/assets.js';

/*
 * Base class for a desktop app, ported from computer-apps/computer-app.js.
 * It is the icon AND the app controller: clicking runs the loading animation,
 * then appLoaded() opens the app's window. Only one app may be active at once,
 * gated through computer.activeAppName (unchanged from the original).
 */
export class AppIcon extends Entity {
    constructor(handler, name) {
        super(handler, 0, 0);
        this.name = name;
        this.type = GameConstants.TYPES.COMPUTER_APP;
        this.zLayer = 1; // desktop layer — always behind app windows
        this.width = GameConstants.ICON_WIDTH;
        this.height = GameConstants.ICON_HEIGHT;
        // Layout box is wider than the 64px icon so long labels (e.g. "Code
        // Man") and the NEW! badge aren't clipped to the icon's border box.
        // The icon stays centered, so icon centers land at the same positions.
        this.bounds = { x: 0, y: 0, width: 128, height: this.height };

        this.state = 'idle';

        const iconDef = Icons[name] || {};
        this.iconSheet = iconDef.sheet || null;
        this.iconFile = iconDef.file || null;

        const loadingDef = LoadingSheets[name];
        this.loadingSheet = loadingDef ? loadingDef.sheet : null;
        this.loadingAnim = loadingDef ? new Animation(loadingDef.sheet.frameCount, loadingDef.speed) : null;

        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view app-icon clickable');
        el.style.position = 'absolute';

        this.imgEl = document.createElement('div');
        this.imgEl.className = 'app-icon__img';

        this.labelEl = document.createElement('div');
        this.labelEl.className = 'app-icon__label';
        this.labelEl.textContent = this.name;

        el.appendChild(this.imgEl);
        el.appendChild(this.labelEl);

        this._showIconFrame();

        el.addEventListener('click', () => this.onClick());
        el.addEventListener('mouseenter', () => el.classList.add('hovered'));
        el.addEventListener('mouseleave', () => el.classList.remove('hovered'));
    }

    _showIconFrame() {
        if (this.iconSheet) {
            this.iconSheet.applyFrame(this.imgEl, 0, this.width, this.height);
        } else if (this.iconFile) {
            this.imgEl.style.backgroundImage = `url("public/resources/${this.iconFile}")`;
            this.imgEl.style.backgroundSize = `${this.width}px ${this.height}px`;
            this.imgEl.style.backgroundPosition = '0 0';
        }
    }

    getComputer() {
        const [computer] = this.handler.getEntityManager().getEntitiesByType(GameConstants.TYPES.COMPUTER);
        if (!computer) throw new Error(`entity with type ${GameConstants.TYPES.COMPUTER} not found.`);
        return computer;
    }

    onClick() {
        const computer = this.getComputer();

        // Another app is open — ignore (matches original gating).
        if (computer.activeAppName && computer.activeAppName !== this.name) return;
        if (this.state !== 'idle') return;

        this.state = 'loading';
        if (this.loadingAnim) this.loadingAnim.reset();
    }

    tick() {
        if (this.state !== 'loading') return;

        // Easter-egg apps have no loading sheet — open immediately.
        if (!this.loadingAnim || !this.loadingSheet) {
            this._finishLoading();
            return;
        }

        // Advance the loading animation on the icon; open on the last frame.
        if (this.loadingAnim.index >= this.loadingAnim.frameCount - 1) {
            this._finishLoading();
            return;
        }

        this.loadingAnim.tick();
        this.loadingSheet.applyFrame(this.imgEl, this.loadingAnim.index, this.width, this.height);
    }

    _finishLoading() {
        const computer = this.getComputer();
        // Code Man toggles rather than staying "active" (per original).
        computer.activeAppName = this.name === GameConstants.APPS.CODE_MAN ? null : this.name;

        if (this.loadingAnim) this.loadingAnim.reset();
        this._showIconFrame();
        this.state = 'idle';

        this.appLoaded();
    }

    // Subclasses open their window here.
    appLoaded() {}
}
