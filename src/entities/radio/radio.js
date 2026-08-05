import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';
import { Sheets } from '../../engine/assets.js';

/*
 * Ported from radio/radio.js. Clicking cycles OFF -> 3 stations -> OFF, plays
 * the matching track, and pops a "Now Playing" speech bubble for ~6 seconds.
 * The bubble is a SEPARATE entity (not a child of the radio) because
 * drawElementImage clips each element to its border box — a child overflowing
 * the 133x74 radio would be cut off.
 */
export class Radio extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);
        this.width = GameConstants.RADIO_WIDTH;
        this.height = GameConstants.RADIO_HEIGHT;
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 1;

        this.states = { OFF: 'off', STATION1: 'station-1', STATION2: 'station-2', STATION3: 'station-3' };
        this.state = this.states.OFF;
        this.frameByState = {
            [this.states.OFF]: 0,
            [this.states.STATION1]: 1,
            [this.states.STATION2]: 2,
            [this.states.STATION3]: 3,
        };

        this.titles = {
            [this.states.STATION1]: 'Dirt',
            [this.states.STATION2]: 'Råtten',
            [this.states.STATION3]: 'BLUE',
        };
        this.artists = {
            [this.states.STATION1]: 'The Greebles',
            [this.states.STATION2]: 'Black Eyeball',
            [this.states.STATION3]: 'The Clue-sters',
        };

        this.banner = null;
        this.bannerCounter = 0;
        this.bannerMax = 60 * 6;

        const el = this.createEl('div', 'view radio clickable');
        el.style.width = `${this.width}px`;
        el.style.height = `${this.height}px`;
        Sheets.radio.applyFrame(el, 0, this.width, this.height);
        el.addEventListener('click', () => this.onClick());
    }

    onClick() {
        const sm = this.handler.getSoundManager();
        switch (this.state) {
            case this.states.OFF: this.state = this.states.STATION1; sm.play('station1'); break;
            case this.states.STATION1: this.state = this.states.STATION2; sm.play('station2'); break;
            case this.states.STATION2: this.state = this.states.STATION3; sm.play('station3'); break;
            case this.states.STATION3: this.state = this.states.OFF; sm.play('bgm'); break;
        }

        Sheets.radio.applyFrame(this.el, this.frameByState[this.state], this.width, this.height);
        this._clearBanner();

        if (this.state !== this.states.OFF) {
            this.banner = this.handler.getEntityManager().addEntity(
                new RadioBanner(this.handler, this.x - 36, this.y + 46, this.titles[this.state], this.artists[this.state]),
            );
            this.bannerCounter = 0;
        }
    }

    _clearBanner() {
        if (this.banner) {
            this.banner.destroySelf();
            this.banner = null;
        }
    }

    tick() {
        if (!this.banner) return;
        this.bannerCounter += 1;
        if (this.bannerCounter >= this.bannerMax) this._clearBanner();
    }
}

/* The "Now Playing" speech bubble — its own entity so it isn't clipped. */
class RadioBanner extends Entity {
    constructor(handler, x, y, title, artist) {
        super(handler, x, y);
        this.zLayer = 2; // above desktop props, below windows
        const el = this.createEl('div', 'view radio__banner');
        el.innerHTML = `Now Playing:<br />${title}<br />${artist}`;
    }
}
