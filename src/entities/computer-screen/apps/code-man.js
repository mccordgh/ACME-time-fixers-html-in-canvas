import { BasicApp } from './basic-app.js';
import { GameConstants } from '../../../constants/game-constants.js';

// Placeholder — replaced with the code-entry puzzle in the P3 slice.
export class CodeMan extends BasicApp {
    constructor(handler) {
        super(handler, GameConstants.APPS.CODE_MAN, {
            title: 'Code Man',
            bodyHtml: '<div class="app-basic__content"><p>Enter the codes you discover.</p></div>',
        });
    }
}
