import { DesktopBackground } from '../entities/desktop-background.js';
import { ComputerScreen } from '../entities/computer-screen/computer-screen.js';
import { Radio } from '../entities/radio/radio.js';
import { Telephone } from '../entities/telephone/telephone.js';
import { WallPaperTear } from '../entities/wall-paper-tear/wall-paper-tear.js';
import { Dialogue } from '../entities/dialogue/dialogue.js';

/*
 * Ported from worlds/world-one.js. Holds the office scene + computer and runs
 * the intro/idle/game-won state machine. Dialogue callbacks are unchanged in
 * spirit; only the rendering path differs.
 */
export class WorldOne {
    constructor(handler) {
        this.handler = handler;
        this.entityManager = handler.createEntityManager();

        this.states = {
            INITIALIZE: 'initialize',
            INTRO: 'intro',
            IDLE: 'idle',
            GAME_WON: 'game-won',
        };

        this.state = this.states.INITIALIZE;
        this.dialogue = null;
    }

    init() {
        this.entityManager.addEntity(new DesktopBackground(this.handler));
        this.entityManager.addEntity(new ComputerScreen(this.handler, 256, 136));
        this.entityManager.addEntity(new Radio(this.handler, 52, 62));
        this.entityManager.addEntity(new Telephone(this.handler, 0, 480));
    }

    // ---- Dialogue helpers (ported) --------------------------------------
    initDialogue() {
        this.dialogue = this.entityManager.addEntity(new Dialogue(this.handler, [
            'Hey, newbie!',
            'Looks like the manager is out sick today...',
            'I bet you can figure this one out on your own, though.',
            'Boot up that computer and check your email!',
        ]));
    }

    createDialogue(textArray) {
        this.dialogue = this.entityManager.addEntity(new Dialogue(this.handler, textArray, true));
    }

    addCorrectPhoneDialogue(callback) {
        this.dialogue = this.entityManager.addEntity(new Dialogue(this.handler, [
            'Hello? HELLO????',
            'Listen keep your voice down... OKAY?!',
            "I'm not supposed to tell you this, but...",
            'The clue is BONK.',
        ]));
        callback();
    }

    addBadPhoneDialogue(callback) {
        this.dialogue = this.entityManager.addEntity(new Dialogue(this.handler, [
            'No answer...',
        ]));
        callback();
    }

    gameWon() {
        this.dialogue = this.entityManager.addEntity(new Dialogue(this.handler, [
            'Yo, newbie! You did it!',
            'Looks like the incidents were resolved!',
            'Great Job!',
            'Also, we need you in on Saturday...',
            'And that piano hammer comes out of your check...',
        ]));
        this.state = this.states.GAME_WON;
    }

    // Called by Dialogue when its text is exhausted.
    dialogueFinished() {
        switch (this.state) {
            case this.states.INITIALIZE:
            case this.states.IDLE:
                break;

            case this.states.INTRO:
                this.entityManager.addEntity(new WallPaperTear(this.handler, 832, 120));
                this.handler.getSoundManager().play('bgm');
                this.state = this.states.IDLE;
                break;

            case this.states.GAME_WON:
                this.handler.getEmailManager().addEmail('easterEggs');
                this.handler.getEmailManager().addEmail('third');
                this.state = this.states.IDLE;
                break;

            default:
                throw new Error(`WorldOne dialogueFinished state "${this.state}" not accounted for`);
        }
    }

    tick(deltaTime) {
        switch (this.state) {
            case this.states.INITIALIZE:
                this.initDialogue();
                this.state = this.states.INTRO;
                break;

            case this.states.INTRO:
            case this.states.IDLE:
            case this.states.GAME_WON:
                break;

            default:
                throw new Error(`WorldOne tick state "${this.state}" not accounted for`);
        }

        this.entityManager.tick(deltaTime);
    }

    render(renderer) {
        this.entityManager.render(renderer);
    }
}
