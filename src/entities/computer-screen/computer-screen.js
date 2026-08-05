import { Entity } from '../../engine/entity.js';
import { GameConstants } from '../../constants/game-constants.js';
import { Sheets } from '../../engine/assets.js';
import { Email } from './apps/email.js';

/*
 * The monitor. Ported from computer-screen/computer-screen.js:
 * OFF (click to boot) -> BOOTING (10-frame boot sheet) -> IDLE (desktop icons).
 * Apps are AppIcon entities positioned by resetAppPositions(); they stay hidden
 * until the desktop is up.
 */
export class ComputerScreen extends Entity {
    constructor(handler, x, y) {
        super(handler, x, y);

        this.states = { OFF: 'off', INITIALIZE: 'initialize', BOOTING: 'booting', IDLE: 'idle' };
        this.state = this.states.OFF;

        this.width = GameConstants.SCREEN_WIDTH;
        this.height = GameConstants.SCREEN_HEIGHT;

        // INTERACTIVE while off (clickable to boot); COMPUTER once on.
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.activeAppName = null;
        this.apps = [];

        // Boot animation stepper.
        this.bootSpeed = 300;
        this.bootElapsed = 0;
        this.bootFrame = 0;

        this._buildEl();
    }

    _buildEl() {
        const el = this.createEl('div', 'view screen screen--off clickable');
        el.style.width = `${this.width}px`;
        el.style.height = `${this.height}px`;

        this.offTextEl = document.createElement('div');
        this.offTextEl.textContent = '[Click to initiate booting sequence]';
        el.appendChild(this.offTextEl);

        this.bootEl = document.createElement('div');
        this.bootEl.className = 'screen__boot';
        this.bootEl.style.display = 'none';
        el.appendChild(this.bootEl);

        el.addEventListener('click', () => this.onClick());
    }

    onClick() {
        if (this.state === this.states.OFF) {
            this.type = GameConstants.TYPES.COMPUTER;
            this.state = this.states.INITIALIZE;
            this.el.classList.remove('clickable');
        }
    }

    initializeApps() {
        // Only Email is enabled at boot (matches the shipping game); the rest
        // are unlocked later by the EmailManager.
        this.apps = [this.handler.getEntityManager().addEntity(new Email(this.handler))];
        this.apps.forEach((app) => app.hide());
    }

    addApp(app) {
        this.apps.push(app);
        this.handler.getEntityManager().addEntity(app);
        this.resetAppPositions();
        if (this.state === this.states.IDLE) app.show();
    }

    tick(deltaTime) {
        switch (this.state) {
            case this.states.OFF:
            case this.states.IDLE:
                break;

            case this.states.INITIALIZE:
                this.el.classList.remove('screen--off');
                this.offTextEl.style.display = 'none';
                this.bootEl.style.display = 'block';
                this.initializeApps();
                this.resetAppPositions();
                this.bootElapsed = 0;
                this.bootFrame = 0;
                Sheets.boot.applyFrame(this.bootEl, 0, this.width, this.height);
                this.state = this.states.BOOTING;
                break;

            case this.states.BOOTING:
                this.bootElapsed += deltaTime * 1000;
                this.bootFrame = Math.min(Math.floor(this.bootElapsed / this.bootSpeed), Sheets.boot.frameCount - 1);
                Sheets.boot.applyFrame(this.bootEl, this.bootFrame, this.width, this.height);

                if (this.bootFrame >= Sheets.boot.frameCount - 1) {
                    this.bootEl.style.display = 'none';
                    this.apps.forEach((app) => app.show());
                    this.state = this.states.IDLE;
                }
                break;

            default:
                throw new Error(`ComputerScreen tick state "${this.state}" not accounted for`);
        }
    }

    // Ported layout for 1..7 apps. Icons are positioned in absolute game coords.
    resetAppPositions() {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const apps = this.apps;
        const bw = (a) => a.bounds.width;
        const bh = (a) => a.bounds.height;

        if (apps.length === 1) {
            apps[0].x = centerX - bw(apps[0]) / 2;
            apps[0].y = centerY - bh(apps[0]);
            return;
        }
        if (apps.length === 2) {
            apps[0].x = centerX - bw(apps[0]) / 2 - 96; apps[0].y = centerY - bh(apps[0]);
            apps[1].x = centerX - bw(apps[1]) / 2 + 96; apps[1].y = centerY - bh(apps[1]);
            return;
        }
        if (apps.length === 3) {
            apps[0].x = centerX - bw(apps[0]) / 2 - 96; apps[0].y = centerY - bh(apps[0]) - 96 + 16;
            apps[1].x = centerX - bw(apps[1]) / 2 + 96; apps[1].y = centerY - bh(apps[1]) - 96 + 16;
            apps[2].x = centerX - bw(apps[2]) / 2; apps[2].y = centerY - bh(apps[1]) + 32 + 16;
            return;
        }
        if (apps.length === 4) {
            apps[0].x = centerX - bw(apps[0]) / 2 - 96; apps[0].y = centerY - bh(apps[0]) - 96 + 16;
            apps[1].x = centerX - bw(apps[1]) / 2 + 96; apps[1].y = centerY - bh(apps[1]) - 96 + 16;
            apps[2].x = centerX - bw(apps[0]) / 2 - 96; apps[2].y = centerY - bh(apps[0]) + 96 - 32;
            apps[3].x = centerX - bw(apps[1]) / 2 + 96; apps[3].y = centerY - bh(apps[1]) + 96 - 32;
            return;
        }
        if (apps.length === 5 || apps.length === 6) {
            // Simple grid fallback (original left these unpositioned).
            apps.forEach((app, i) => {
                app.x = centerX - 160 + (i % 3) * 128;
                app.y = centerY - 96 + Math.floor(i / 3) * 112;
            });
            return;
        }
        if (apps.length === 7) {
            apps[0].x = centerX - bw(apps[0]) / 2 - 96; apps[0].y = centerY - bh(apps[0]) - 96 - 32 - 16;
            apps[1].x = centerX - bw(apps[1]) / 2 + 96; apps[1].y = centerY - bh(apps[1]) - 96 - 32 - 16;
            apps[2].x = centerX - bw(apps[0]) / 2 - 96; apps[2].y = centerY - bh(apps[0]) + 112 - 16;
            apps[3].x = centerX - bw(apps[1]) / 2 + 96; apps[3].y = centerY - bh(apps[1]) + 112 - 16;
            apps[4].x = centerX - bw(apps[4]) / 2 + 16; apps[4].y = centerY - bh(apps[4]) + 8;
            apps[5].x = centerX - bw(apps[5]) / 2 - 124; apps[5].y = centerY - bh(apps[5]) + 8;
            apps[6].x = centerX - bw(apps[6]) / 2 + 192; apps[6].y = centerY - bh(apps[6]) + 8;
            return;
        }

        throw new Error(`apps length greater than expected (${apps.length}) in resetAppPositions()`);
    }
}
