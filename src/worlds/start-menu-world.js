import { GiantInteractiveHack } from '../entities/giant-interactive-hack.js';

// Ported from worlds/start-menu-world.js — a title screen that, when clicked,
// swaps in WorldOne.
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
        this.entityManager.addEntity(new GiantInteractiveHack(this.handler, 0, 0));
    }
}
