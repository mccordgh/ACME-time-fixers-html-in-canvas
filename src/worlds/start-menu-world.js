import { GiantInteractiveHack } from '../entities/giant-interactive-hack.js';
import { DesktopBackground } from '../entities/desktop-background.js';
import { Radio } from '../entities/radio/radio.js';
import { Telephone } from '../entities/telephone/telephone.js';

/*
 * Ported from worlds/start-menu-world.js — a title screen that, when clicked,
 * swaps in WorldOne. The office scene (background + radio + telephone) is shown
 * behind the credits so the title matches the game view; a full-screen credits
 * overlay catches the click.
 */
export class StartMenuWorld {
    constructor(handler) {
        this.handler = handler;
        this.entityManager = handler.createEntityManager();
    }

    tick(deltaTime) {
        this.entityManager.tick(deltaTime);
    }

    render(renderer) {
        this.entityManager.render(renderer);
    }

    init() {
        this.entityManager.addEntity(new DesktopBackground(this.handler));
        this.entityManager.addEntity(new Radio(this.handler, 52, 62));
        this.entityManager.addEntity(new Telephone(this.handler, 0, 480));
        this.entityManager.addEntity(new GiantInteractiveHack(this.handler, 0, 0));
    }
}
