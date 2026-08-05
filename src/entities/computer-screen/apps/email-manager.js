import { GameConstants } from '../../../constants/game-constants.js';
import { Footage } from './footage.js';
import { CodeMan } from './code-man.js';
import { TheCoreApp, MeMyselfIApp, CodersGameApp } from './easter-eggs.js';

/*
 * Ported from email/email-manager.js. Unlocks desktop apps and delivers new
 * emails in response to game progress.
 */
export class EmailManager {
    constructor(handler) {
        this.handler = handler;
    }

    getComputer() {
        const [computer] = this.handler.getEntityManager().getEntitiesByType(GameConstants.TYPES.COMPUTER);
        if (!computer) throw new Error(`entity with type ${GameConstants.TYPES.COMPUTER} not found.`);
        return computer;
    }

    appExistsOnComputer(computer, name) {
        return computer.apps.some((app) => app.name === name);
    }

    unlockApp(appName) {
        const computer = this.getComputer();

        if (Array.isArray(appName)) {
            if (!this.appExistsOnComputer(computer, GameConstants.APPS.THE_CORE)) computer.addApp(new TheCoreApp(this.handler));
            if (!this.appExistsOnComputer(computer, GameConstants.APPS.ME_MYSELF_I)) computer.addApp(new MeMyselfIApp(this.handler));
            if (!this.appExistsOnComputer(computer, GameConstants.APPS.THE_CODERS_GAME)) computer.addApp(new CodersGameApp(this.handler));
            return;
        }

        switch (appName) {
            case GameConstants.APPS.FOOTAGE:
                if (!this.appExistsOnComputer(computer, GameConstants.APPS.FOOTAGE)) computer.addApp(new Footage(this.handler));
                break;
            case GameConstants.APPS.CODE_MAN:
                if (!this.appExistsOnComputer(computer, GameConstants.APPS.CODE_MAN)) computer.addApp(new CodeMan(this.handler));
                break;
            default:
                throw new Error(`${appName} is not a valid app name to unlock`);
        }
    }

    addEmail(name) {
        const emailApp = this.handler.getEntityManager().findEntityByName(GameConstants.APPS.EMAIL);
        if (!emailApp) throw new Error(`App with name ${GameConstants.APPS.EMAIL} not found!`);
        emailApp.addEmail(name);
    }
}
