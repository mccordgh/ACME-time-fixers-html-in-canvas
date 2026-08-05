import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';

/*
 * Ported from telephone/telephone.js + tele-button.js. Nine randomly-numbered
 * keys; dialing 7+ digits places a call; "42424242" reaches Mom (the good
 * clue), anything else is a dead line. Buttons are child elements of the phone
 * view so they move with it.
 */
export class Telephone extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);
        this.width = 248;
        this.height = 185;
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 1;

        this.states = { IDLE: 'idle', CALLING: 'calling', CALLED: 'called' };
        this.state = this.states.IDLE;

        this.numberSeries = '';
        this.callingCounter = 0;
        this.callingMax = 120;
        this.seriesFlashTimer = 0;

        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view phone');
        el.style.width = `${this.width}px`;
        el.style.height = `${this.height}px`;

        this.seriesEl = document.createElement('div');
        this.seriesEl.className = 'phone__series';
        el.appendChild(this.seriesEl);

        this._buildButtons(el);
    }

    _buildButtons(el) {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 42];
        const xOffset = 120;
        let yOffset = 68;
        let perspectiveOffset = 0;

        for (let i = 0; i < 9; i += 1) {
            const index = window.rndInt(0, numbers.length - 1);
            const number = numbers[index];
            numbers.splice(index, 1);

            if (i >= 3 && i <= 5) perspectiveOffset = -4;
            if (i >= 6 && i <= 8) perspectiveOffset = -8;
            if (i % 3 === 0 && i !== 0) yOffset += GameConstants.TELEBUTTON_HEIGHT;

            const bx = xOffset + (i % 3) * GameConstants.TELEBUTTON_WIDTH + perspectiveOffset;
            const by = yOffset;

            const btn = document.createElement('div');
            btn.className = 'tele-button clickable';
            btn.style.left = `${bx}px`;
            btn.style.top = `${by}px`;
            btn.textContent = String(number);
            btn.addEventListener('click', () => this._pressNumber(number));
            el.appendChild(btn);
        }
    }

    _pressNumber(number) {
        this.handler.getSoundManager().play('dialing');

        if (this.state !== this.states.IDLE) return;

        this.numberSeries += number.toString();
        this._renderSeries();

        if (this.numberSeries.length >= 7) {
            this.handler.getSoundManager().play('phoneRinging');
            this.state = this.states.CALLING;
        }
    }

    endPhoneCall() {
        this.numberSeries = '';
        this.state = this.states.IDLE;
        this._renderSeries();
    }

    _renderSeries() {
        let series = this.numberSeries;
        if (series.length > 3) {
            series = `${series.substring(0, 3)}-${series.substring(3)}`;
        }
        this.seriesEl.textContent = series;
    }

    tick() {
        switch (this.state) {
            case this.states.IDLE:
                this.seriesEl.classList.remove('phone__series--hidden');
                break;

            case this.states.CALLING:
                // flash the series while ringing
                this.seriesFlashTimer += 1;
                this.seriesEl.classList.toggle('phone__series--hidden', this.seriesFlashTimer % 40 < 20);

                this.callingCounter += 1;
                if (this.callingCounter > this.callingMax) {
                    this.callingCounter = 0;
                    this.seriesEl.classList.remove('phone__series--hidden');
                    this.state = this.states.CALLED;

                    if (this.numberSeries === '42424242') {
                        this.handler.getWorld().addCorrectPhoneDialogue(() => this.endPhoneCall());
                    } else {
                        this.handler.getWorld().addBadPhoneDialogue(() => this.endPhoneCall());
                    }
                }
                break;

            case this.states.CALLED:
                break;

            default:
                throw new Error(`Telephone tick state not recognized: ${this.state}`);
        }
    }
}
