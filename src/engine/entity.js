/*
 * Base game entity. In the original every entity implemented render(graphics)
 * to draw itself procedurally. Here an entity instead owns a DOM element
 * (`this.el`) — its "view" — which the active Renderer composites into the
 * canvas (or shows in the fallback overlay). Interaction is handled by native
 * DOM event listeners the subclass attaches to `this.el`, replacing the old
 * spatial-grid mouse system.
 */
export class Entity {
    constructor(handler, x = 0, y = 0) {
        this.handler = handler;
        this.x = x;
        this.y = y;
        this.visible = true;
        this.el = null;
        this.type = null;
        this.id = 0;
        // Draw layer: higher composites on top regardless of insertion order.
        // 0 background, 1 desktop props/icons, 2 popups, 3 windows,
        // 4 fullscreen players, 5 dialogue, 6 title overlay.
        this.zLayer = 0;
    }

    // Create and remember this entity's root view element.
    createEl(tag = 'div', className = '') {
        const el = document.createElement(tag);
        if (className) el.className = className;
        el.dataset.entity = this.constructor.name;
        this.el = el;
        return el;
    }

    tick(_deltaTime) {}

    setPos(x, y) {
        this.x = x;
        this.y = y;
    }

    show() {
        this.visible = true;
        if (this.el) this.el.classList.remove('view--hidden');
    }

    hide() {
        this.visible = false;
        if (this.el) this.el.classList.add('view--hidden');
    }

    // Called by EntityManager after the element is in the DOM.
    onMount() {}

    // Called by EntityManager before the element is removed.
    onRemove() {}

    destroySelf() {
        this.handler.getEntityManager().removeEntity(this);
    }
}
