import { Entity } from '../engine/entity.js';

// The office scene behind everything. Non-interactive; drawn first (z=0).
export class DesktopBackground extends Entity {
    constructor(handler) {
        super(handler, 0, 0);
        this.createEl('div', 'view desktop-bg');
    }
}
