// Ported from the original states/state-manager.js.
export class StateManager {
    constructor() {
        this.currentState = null;
    }

    getState() {
        return this.currentState;
    }

    setState(state) {
        this.currentState = state;
    }
}

// Ported from states/game-state.js — render now receives the Renderer.
export class GameState {
    constructor(managerHandler, world) {
        this.managerHandler = managerHandler;
        this.world = world;
    }

    tick(deltaTime) {
        this.world.tick(deltaTime);
    }

    render(renderer) {
        this.world.render(renderer);
    }

    getWorld() {
        return this.world;
    }

    setWorld(world) {
        this.world = world;
    }
}
