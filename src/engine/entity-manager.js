/*
 * Holds the world's entities, ticks them, and delegates rendering to the
 * Renderer. Mounting/unmounting an entity attaches/detaches its view element
 * from the DOM. Hit-testing is gone — entities wire native DOM listeners on
 * their own elements — so this is much simpler than the original.
 */
let idCounter = 1;

export class EntityManager {
    constructor(handler) {
        this.handler = handler;
        this.entities = [];
    }

    tick(deltaTime) {
        // Copy guard: ticks may add/remove entities mid-iteration.
        const snapshot = this.entities.slice();
        for (let i = 0; i < snapshot.length; i += 1) {
            snapshot[i].tick(deltaTime);
        }
    }

    render(renderer) {
        renderer.renderEntities(this.entities);
    }

    addEntity(entity, addToFront = false) {
        entity.id = idCounter;
        idCounter += 1;

        if (addToFront) {
            this.entities.unshift(entity);
        } else {
            this.entities.push(entity);
        }

        if (entity.el) {
            this.handler.getRenderer().mount(entity.el);
        }
        entity.onMount();

        return entity;
    }

    removeEntity(entity) {
        const index = this.entities.indexOf(entity);
        if (index === -1) return;

        entity.onRemove();
        if (entity.el) {
            this.handler.getRenderer().unmount(entity.el);
        }

        this.entities.splice(index, 1);
    }

    findEntityByName(name) {
        return this.entities.find((entity) => entity.name === name);
    }

    getEntitiesByType(type) {
        return this.entities.filter((entity) => entity.type === type);
    }
}
