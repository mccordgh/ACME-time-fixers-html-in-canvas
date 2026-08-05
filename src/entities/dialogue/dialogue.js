import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';

/*
 * Ported from dialogue/dialogue.js. Types each sentence letter-by-letter with
 * chatter SFX; a click (once the sentence is fully shown) advances. When the
 * text runs out it notifies the world and removes itself.
 */
export class Dialogue extends Entity {
    constructor(handler, textArray, isRobot = false) {
        super(handler, GameConstants.DIALOGUE.X, GameConstants.DIALOGUE.Y);
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 5; // narration sits above windows
        this.isRobot = isRobot;

        this.words = [];
        this.dialogue = '';
        this.speechTimer = 5;
        this.wasClicked = false;
        this.soundCounter = 0;
        this.soundCounterMax = 2;

        this.addWords(textArray);
        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view');
        el.style.width = `${GameConstants.GAME_WIDTH}px`;
        el.style.height = `${GameConstants.GAME_HEIGHT}px`;
        // scrim is full-screen and takes x/y from the entity (0,0-ish); the
        // entity's own x/y offset the box, so anchor children absolutely.
        el.style.left = '0';
        el.style.top = '0';
        this.x = 0;
        this.y = 0;

        el.innerHTML = `
            <div class="dialogue-scrim"></div>
            <div class="dialogue-box clickable">
                <span class="dialogue-box__text"></span>
                <span class="dialogue-box__next" style="display:none;">›</span>
            </div>`;

        this.textEl = el.querySelector('.dialogue-box__text');
        this.nextEl = el.querySelector('.dialogue-box__next');
        el.querySelector('.dialogue-box').addEventListener('click', () => this.onClick());
    }

    addWords(textArray) {
        const arr = Array.isArray(textArray) ? textArray : [textArray];
        arr.forEach((w) => this.words.push(w.split('')));
    }

    onClick() {
        if (this.words[0] && !this.words[0].length) {
            this.wasClicked = true;
        }
    }

    sayNextLetter() {
        this.dialogue += this.words[0].shift();
        this.speechTimer = 0;
    }

    readNextSentence() {
        this.words.shift();
        this.dialogue = '';
    }

    tick() {
        if (!this.words.length) {
            this.handler.getWorld().dialogueFinished();
            this.destroySelf();
            return;
        }

        if (this.speechTimer >= 2) {
            if (this.words[0].length) {
                this.soundCounter += 1;
                if (this.soundCounter > this.soundCounterMax) {
                    this.handler.getSoundManager().speak(this.isRobot);
                    this.soundCounter = 0;
                }
                this.sayNextLetter();
            } else if (this.wasClicked) {
                this.wasClicked = false;
                this.readNextSentence();
            }
        }

        if (this.speechTimer < 30) this.speechTimer += 1;

        // Reflect state into the DOM.
        this.textEl.textContent = this.dialogue;
        const sentenceDone = this.words[0] && this.words[0].length === 0;
        this.nextEl.style.display = sentenceDone ? 'inline' : 'none';
    }
}
