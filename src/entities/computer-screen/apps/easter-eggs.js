import { BasicApp } from './basic-app.js';
import { GameConstants } from '../../../constants/game-constants.js';

// The js13k easter-egg apps unlocked by Kenny's email. In the original these
// embedded three tiny jam games; here they open a simple window describing them.
const eggBody = (name) => `
    <div class="app-basic__content">
        <p><strong>${name}</strong></p>
        <p>A secret js13k game from the basement crew.</p>
        <p style="opacity:.7">(Easter-egg mini-game — placeholder in this port.)</p>
    </div>`;

export class TheCoreApp extends BasicApp {
    constructor(handler) {
        super(handler, GameConstants.APPS.THE_CORE, { title: 'The Core', bodyHtml: eggBody('The Core') });
    }
}

export class MeMyselfIApp extends BasicApp {
    constructor(handler) {
        super(handler, GameConstants.APPS.ME_MYSELF_I, { title: 'Me, Myself, & I', bodyHtml: eggBody('Me, Myself, & I') });
    }
}

export class CodersGameApp extends BasicApp {
    constructor(handler) {
        super(handler, GameConstants.APPS.THE_CODERS_GAME, { title: "Coder's Game", bodyHtml: eggBody("Coder's Game") });
    }
}
