import { BasicApp } from './basic-app.js';
import { GameConstants } from '../../../constants/game-constants.js';

// Placeholder — replaced with the full footage-review mini-game in the P3 slice.
export class Footage extends BasicApp {
    constructor(handler) {
        super(handler, GameConstants.APPS.FOOTAGE, {
            title: 'Footage',
            bodyHtml: '<div class="app-basic__content"><p>Footage review app.</p></div>',
        });
    }
}
