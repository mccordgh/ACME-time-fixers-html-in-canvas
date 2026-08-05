import { AppIcon } from '../app-icon.js';
import { GameConstants } from '../../../constants/game-constants.js';

/*
 * Ported from code-man/code-man.js. Prompts for a code; the three valid clues
 * (BONK / UFO / BLUE, found via the phone, wallpaper and radio) each reveal a
 * Settings toggle. Code Man does not stay "active" — it just prompts and closes.
 */
export class CodeMan extends AppIcon {
    constructor(handler) {
        super(handler, GameConstants.APPS.CODE_MAN);
    }

    badClue() {
        this.handler.getWorld().createDialogue([
            'INPUT NOT RECOGNIZED',
            'TRY AGAIN, HUMAN... :O',
        ]);
    }

    appLoaded() {
        let clue = window.prompt('GIVE YOUR CODE TO CODE MAN NOW:');

        if (!clue) {
            this.badClue();
            return;
        }

        clue = clue.trim().toUpperCase();

        let correct;
        switch (clue) {
            case 'BONK': correct = this.handler.getSettingsManager().showSetting(1); break;
            case 'UFO': correct = this.handler.getSettingsManager().showSetting(2); break;
            case 'BLUE': correct = this.handler.getSettingsManager().showSetting(3); break;
            default: this.badClue(); return;
        }

        if (correct) {
            this.handler.getWorld().createDialogue([
                'SYSTEM SETTINGS HAVE BEEN UPDATED',
                'HAVE A NICE DAY, HUMAN... :)',
            ]);
        } else {
            this.handler.getWorld().createDialogue([
                'I ALREADY UPDATED THAT SETTING',
                'FOR YOU, HUMAN... :|',
            ]);
        }
    }
}
