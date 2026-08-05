import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';
import { Sheets } from '../../engine/assets.js';

/*
 * Ported from radio/radio.js. Clicking cycles OFF -> 3 stations -> OFF, plays
 * the matching track, and flashes a "Now Playing" banner for ~6 seconds.
 */
export class Radio extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);
        this.width = GameConstants.RADIO_WIDTH;
        this.height = GameConstants.RADIO_HEIGHT;
        this.type = GameConstants.TYPES.INTERACTIVE;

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

        this.bannerCounter = 0;
        this.showBannerMax = 60 * 6;
        this.showBanner = false;

        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view radio clickable');
        el.style.width = `${this.width}px`;
        el.style.height = `${this.height}px`;
        Sheets.radio.applyFrame(el, 0, this.width, this.height);

        this.bannerEl = document.createElement('div');
        this.bannerEl.className = 'radio__banner';
        this.bannerEl.style.display = 'none';
        el.appendChild(this.bannerEl);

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

        if (this.state !== this.states.OFF) {
            this.bannerCounter = 0;
            this.showBanner = true;
            this.bannerEl.innerHTML = `Now Playing:<br />${this.titles[this.state]}<br />${this.artists[this.state]}`;
            this.bannerEl.style.display = 'block';
        } else {
            this.showBanner = false;
            this.bannerEl.style.display = 'none';
        }
    }

    tick() {
        if (!this.showBanner) return;
        this.bannerCounter += 1;
        if (this.bannerCounter >= this.showBannerMax) {
            this.showBanner = false;
            this.bannerCounter = 0;
            this.bannerEl.style.display = 'none';
        }
    }
}
