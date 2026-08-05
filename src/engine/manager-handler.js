import { EntityManager } from './entity-manager.js';
import { StateManager, GameState } from './state-manager.js';
import { SoundManager } from '../sound/sound-manager.js';
import { EmailManager } from '../entities/computer-screen/apps/email-manager.js';
import { FootageManager } from '../entities/computer-screen/apps/footage-manager.js';
import { SettingsManager } from '../entities/computer-screen/apps/settings-manager.js';

/*
 * Dependency container, ported from helpers/manager-handler.js. The graphics /
 * mouse managers are replaced by a single Renderer (created in main.js and
 * injected here); everything else keeps the original wiring.
 */
export class ManagerHandler {
    constructor(game, renderer) {
        this.game = game;
        this.renderer = renderer;

        this.entityManager = null;
        this.stateManager = null;
        this.soundManager = null;
        this.emailManager = null;
        this.footageManager = null;
        this.settingsManager = null;
        this.world = null;
    }

    getGame() {
        return this.game;
    }

    getRenderer() {
        return this.renderer;
    }

    getEntityManager() {
        return this.entityManager;
    }

    getStateManager() {
        return this.stateManager;
    }

    getSoundManager() {
        return this.soundManager;
    }

    getEmailManager() {
        return this.emailManager;
    }

    getFootageManager() {
        return this.footageManager;
    }

    getSettingsManager() {
        return this.settingsManager;
    }

    getWorld() {
        return this.world;
    }

    createEntityManager() {
        this.entityManager = new EntityManager(this);
        return this.entityManager;
    }

    createStateManager() {
        this.stateManager = new StateManager();
        return this.stateManager;
    }

    createSoundManager() {
        this.soundManager = new SoundManager(this);
        return this.soundManager;
    }

    createEmailManager() {
        this.emailManager = new EmailManager(this);
        return this.emailManager;
    }

    createFootageManager() {
        this.footageManager = new FootageManager(this);
        return this.footageManager;
    }

    createSettingsManager() {
        this.settingsManager = new SettingsManager(this);
        return this.settingsManager;
    }

    setWorld(world) {
        this.world = world;
        return world;
    }

    // Swap worlds and rebuild the game state (used start-menu -> world-one).
    // Tear down the previous world's view elements first so its DOM does not
    // linger over the new world.
    updateWorld(world) {
        this.renderer.clearViews();
        this.setWorld(world);
        const gameState = new GameState(this, world);
        this.stateManager.setState(gameState);
    }
}
