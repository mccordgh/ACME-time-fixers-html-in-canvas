import { Entity } from '../engine/entity.js';
import { GameConstants } from '../constants/game-constants.js';
import { WorldOne } from '../worlds/world-one.js';

/*
 * Ported from worlds/giant-interactive-hack.js. The original drew the title +
 * credits text procedurally across the whole canvas; here it's an HTML panel.
 * Clicking anywhere swaps in WorldOne.
 */
export class GiantInteractiveHack extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 6; // title overlay above the office scene

        const el = this.createEl('div', 'view start-menu clickable');
        el.innerHTML = `
            <div class="start-menu__panel">
                <h1 class="start-menu__title">ACME Time Fixers</h1>
                <p class="start-menu__credits">
                    Matthew McCord — Programming, Sound, Game Design, Art<br />
                    Addison Craik — Art, Programming<br />
                    Keith Davis — Narrative, Game Design
                </p>
                <div class="start-menu__begin">Click Here to Begin</div>
            </div>`;

        el.addEventListener('click', () => this.begin());
    }

    begin() {
        const world = new WorldOne(this.handler);
        this.handler.updateWorld(world);
        world.init();
    }
}
