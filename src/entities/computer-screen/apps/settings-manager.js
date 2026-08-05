import { GameConstants } from '../../../constants/game-constants.js';
import { Settings } from './settings.js';

/*
 * Ported from settings/settings-manager.js. Reveals a hidden setting, creating
 * (and unlocking) the Settings app on first use.
 */
export class SettingsManager {
    constructor(handler) {
        this.handler = handler;
    }

    showSetting(number) {
        let settingsApp = this.handler.getEntityManager().findEntityByName(GameConstants.APPS.SETTINGS);

        if (!settingsApp) {
            settingsApp = new Settings(this.handler);
            const [computer] = this.handler.getEntityManager().getEntitiesByType(GameConstants.TYPES.COMPUTER);
            computer.addApp(settingsApp);
        }

        return settingsApp.showSetting(number);
    }
}
