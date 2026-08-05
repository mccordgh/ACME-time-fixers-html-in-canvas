import { AppIcon } from '../app-icon.js';
import { Entity } from '../../../engine/entity.js';
import { BasicWindow } from './basic-app.js';
import { GameConstants } from '../../../constants/game-constants.js';
import { Animation, Sheets, FootageClips } from '../../../engine/assets.js';

/*
 * Ported from footage/*. Review three incident clips. Each starts as a "death"
 * clip; entering the matching code + checking the Settings toggle swaps it to
 * the "alive" clip (updateFootage). Watching the alive clip records
 * watchedBestVideo; once every victim is intervened + their best clip watched,
 * the world is won. First clip watched delivers the "second" email (Code Man).
 */
export class Footage extends AppIcon {
    constructor(handler) {
        super(handler, GameConstants.APPS.FOOTAGE);
        this.watchedCounter = 0;

        this.videos = {
            johnDies: { clueNumber: 1, who: 'John Smith', type: 'death', clip: FootageClips.johnDies },
            johnLives: { clueNumber: 1, who: 'John Smith', type: 'alive', clip: FootageClips.johnLives },
            oliviaDies: { clueNumber: 2, who: 'Olivia Bouqets', type: 'death', clip: FootageClips.oliviaDies },
            oliviaLives: { clueNumber: 2, who: 'Olivia Bouqets', type: 'alive', clip: FootageClips.oliviaLives },
            peterDies: { clueNumber: 3, who: 'Peter Pipers', type: 'death', clip: FootageClips.peterDies },
            peterLives: { clueNumber: 3, who: 'Peter Pipers', type: 'alive', clip: FootageClips.peterLives },
        };

        this.footage = [
            new BigFootage(this.handler, this.videos.johnDies, () => this.increaseWatchedCounter()),
            new BigFootage(this.handler, this.videos.oliviaDies, () => this.increaseWatchedCounter()),
            new BigFootage(this.handler, this.videos.peterDies, () => this.increaseWatchedCounter()),
        ];
    }

    increaseWatchedCounter() {
        this.watchedCounter += 1;
        if (this.watchedCounter === 1) {
            this.handler.getEmailManager().addEmail('second');
        }
    }

    appLoaded() {
        this.window = this.handler.getEntityManager().addEntity(
            new FootageLibrary(this.handler, this.footage, () => this._onClose()),
        );
    }

    _onClose() {
        this.getComputer().activeAppName = null;
        this.window = null;
    }

    // Swap a victim's clip from death to alive after intervention.
    updateFootage(clueNumber) {
        const livesByClue = {
            1: this.videos.johnLives,
            2: this.videos.oliviaLives,
            3: this.videos.peterLives,
        };
        let replaced = false;
        for (let i = 0; i < this.footage.length; i += 1) {
            if (this.footage[i].video.clueNumber === clueNumber) {
                this.footage[i] = new BigFootage(this.handler, livesByClue[clueNumber]);
                replaced = true;
            }
        }
        if (!replaced) throw new Error(`video with clue number ${clueNumber} not found`);
    }
}

/* The footage library window (list of clips + statuses). */
class FootageLibrary extends BasicWindow {
    constructor(handler, footage, onClose) {
        super(handler, 'Footage — Incident Library', '', onClose, { width: 768, height: 620 });
        this.type = GameConstants.TYPES.FOOTAGE_ITEMS;
        this.footage = footage;
        this.render();
    }

    render() {
        this.bodyEl.innerHTML = '';
        this.footage.forEach((big) => {
            const row = document.createElement('div');
            row.className = 'footage__row clickable';
            const status = big.video.status || 'N/A (Please watch video)';
            row.innerHTML = `<span style="flex:0 0 220px;font-weight:700;">${big.video.who}</span><span>${status}</span>`;
            row.addEventListener('click', () => this._open(big));
            this.bodyEl.appendChild(row);
        });
    }

    _open(big) {
        // Hide the library window while the clip plays, restore it on close.
        this.hide();
        big.setOnClosed = () => { this.show(); this.render(); };
        this.handler.getEntityManager().addEntity(big);
    }
}

/*
 * The full-screen clip player, positioned over the monitor. IDLE shows a play
 * button; PLAYING animates the 18-frame clip; FINISHED shows the last frame + a
 * close control. On close it records progress and may win the game.
 */
class BigFootage extends Entity {
    constructor(handler, video, increaseWatchedCounter = null) {
        super(handler, 0, 0);
        this.type = GameConstants.TYPES.INTERACTIVE;
        this.zLayer = 4; // fullscreen clip player, above the library window
        this.video = video;
        this.increaseWatchedCounter = increaseWatchedCounter;
        this.setOnClosed = null;

        this.states = { IDLE: 'idle', PLAYING: 'playing', FINISHED: 'finished' };
        this.state = this.states.IDLE;
        this.anim = new Animation(video.clip.frameCount, 100);

        this._buildEl();
    }

    _buildEl() {
        const [computer] = this.handler.getEntityManager().getEntitiesByType(GameConstants.TYPES.COMPUTER);
        const cx = computer ? computer.x : 256;
        const cy = computer ? computer.y : 136;

        const el = this.createEl('div', 'view clickable');
        el.style.width = `${GameConstants.GAME_WIDTH}px`;
        el.style.height = `${GameConstants.GAME_HEIGHT}px`;

        this.clipEl = document.createElement('div');
        this.clipEl.className = 'footage-clip';
        this.clipEl.style.left = `${cx}px`;
        this.clipEl.style.top = `${cy}px`;
        this.clipEl.style.width = `${GameConstants.SCREEN_WIDTH}px`;
        this.clipEl.style.height = `${GameConstants.SCREEN_HEIGHT}px`;

        this.closeEl = document.createElement('div');
        this.closeEl.className = 'footage-close';
        this.closeEl.textContent = '✕';
        this.closeEl.style.left = `${cx + GameConstants.SCREEN_WIDTH - 56}px`;
        this.closeEl.style.top = `${cy + 16}px`;
        this.closeEl.style.display = 'none';

        el.innerHTML = '<div class="dialogue-scrim" style="position:absolute;left:0;top:0;"></div>';
        el.appendChild(this.clipEl);
        el.appendChild(this.closeEl);

        this._showIdle();
        el.addEventListener('click', () => this.onClick());
    }

    _showIdle() {
        Sheets.bigFootagePlay.applyFrame(this.clipEl, 0, GameConstants.SCREEN_WIDTH, GameConstants.SCREEN_HEIGHT);
    }

    onClick() {
        switch (this.state) {
            case this.states.IDLE:
                this.state = this.states.PLAYING;
                this.anim.reset();
                break;

            case this.states.PLAYING:
                break;

            case this.states.FINISHED:
                this._close();
                break;
        }
    }

    _close() {
        if (this.setOnClosed) this.setOnClosed();
        if (this.increaseWatchedCounter) this.increaseWatchedCounter();
        if (this.handler.getFootageManager().isLogComplete()) {
            this.handler.getWorld().gameWon();
        }
        this.destroySelf();
    }

    tick() {
        if (this.state !== this.states.PLAYING) return;

        if (this.anim.index >= this.anim.frameCount - 1) {
            this.video.status = this.video.type === 'death' ? 'Deceased' : 'Alive';
            if (this.video.type === 'alive') {
                this.handler.getFootageManager().updateWatchedBestVideo(this.video.clueNumber);
            }
            this.state = this.states.FINISHED;
            this.closeEl.style.display = 'flex';
            return;
        }

        this.anim.tick();
        this.video.clip.applyFrame(this.clipEl, this.anim.index, GameConstants.SCREEN_WIDTH, GameConstants.SCREEN_HEIGHT);
    }
}
