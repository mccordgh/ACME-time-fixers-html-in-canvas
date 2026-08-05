import { GameConstants } from '../../../constants/game-constants.js';

/*
 * Ported from footage/footage-manager.js. Tracks, per victim, whether the player
 * intervened (checked the matching Settings toggle) and whether they watched the
 * "alive" clip. isLogComplete() gates the win. (The original's completeness
 * check is reproduced faithfully, quirks included.)
 */
export class FootageManager {
    constructor(handler) {
        this.handler = handler;
        this.log = {
            john: { number: 1, name: 'John Smith', intervened: false, watchedBestVideo: false },
            olivia: { number: 2, name: 'Olivia Bouqets', intervened: false, watchedBestVideo: false },
            peter: { number: 3, name: 'Peter Pipers', intervened: false, watchedBestVideo: false },
        };
    }

    interveneClue(clueNumber) {
        switch (clueNumber) {
            case 1: this.log.john.intervened = true; break;
            case 2: this.log.olivia.intervened = true; break;
            case 3: this.log.peter.intervened = true; break;
            default: throw new Error(`clue number ${clueNumber} not recognized in interveneClue`);
        }

        const footageApp = this.handler.getEntityManager().findEntityByName(GameConstants.APPS.FOOTAGE);
        if (!footageApp) throw new Error('Footage app not found in interveneClue');
        footageApp.updateFootage(clueNumber);
    }

    updateWatchedBestVideo(clueNumber) {
        switch (clueNumber) {
            case 1: this.log.john.watchedBestVideo = true; break;
            case 2: this.log.olivia.watchedBestVideo = true; break;
            case 3: this.log.peter.watchedBestVideo = true; break;
            default: throw new Error(`clue number ${clueNumber} not recognized in updateWatchedBestVideo`);
        }
    }

    isLogComplete() {
        return !!this.log.john.intervened
            && !!this.log.olivia.watchedBestVideo
            && !!this.log.olivia.intervened
            && !!this.log.peter.watchedBestVideo
            && !!this.log.peter.intervened;
    }
}
