import { GameConstants } from '../constants/game-constants.js';
import { ManagerHandler } from './manager-handler.js';
import { GameState } from './state-manager.js';
import { StartMenuWorld } from '../worlds/start-menu-world.js';

/*
 * Fixed-timestep loop, ported from classes/game.js. The only structural change:
 * render() delegates to the injected Renderer instead of a canvas-2D graphics
 * wrapper.
 */
export class Game {
    constructor(renderer) {
        this.renderer = renderer;
    }

    initialize() {
        this.managerHandler = new ManagerHandler(this, this.renderer);
        this.stateManager = this.managerHandler.createStateManager();
        this.managerHandler.createSoundManager();
        this.managerHandler.createEmailManager();
        this.managerHandler.createFootageManager();
        this.managerHandler.createSettingsManager();

        const world = new StartMenuWorld(this.managerHandler);
        this.managerHandler.setWorld(world);

        const gameState = new GameState(this.managerHandler, world);
        this.stateManager.setState(gameState);

        world.init();
    }

    run() {
        this.initialize();

        const timePerTick = 1000 / GameConstants.FPS;
        let timer = 0;
        let lastTime = Date.now();

        const loop = () => {
            const now = Date.now();
            timer += now - lastTime;
            lastTime = now;

            if (timer >= timePerTick) {
                const deltaTime = timer / 1000;
                try {
                    this.tick(deltaTime);
                    this.render();
                } catch (err) {
                    // Never let a single frame's error stop the loop.
                    console.error('[ACME] frame error:', err);
                }
                timer = 0;
            }

            window.requestAnimationFrame(loop);
        };

        loop();
    }

    tick(deltaTime) {
        this.stateManager.getState().tick(deltaTime);
    }

    render() {
        this.stateManager.getState().render(this.renderer);
    }
}
