import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';
import { Sheets } from '../../engine/assets.js';

/*
 * Ported from wall-paper-tear/wall-paper-tear.js. Clicking peels the wallpaper
 * through five sprite frames, revealing a hidden clue behind it.
 */
export class WallPaperTear extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);
        this.width = 192;
        this.height = 192;
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 1;

        this.frame = 0; // 0..4
        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view wallpaper-tear clickable');
        Sheets.wallpaper.applyFrame(el, 0, this.width, this.height);
        el.addEventListener('click', () => this.onClick());
    }

    onClick() {
        if (this.frame < Sheets.wallpaper.frameCount - 1) {
            this.frame += 1;
            Sheets.wallpaper.applyFrame(this.el, this.frame, this.width, this.height);
        }
    }
}
