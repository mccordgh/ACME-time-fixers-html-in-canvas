import { GameConstants } from '../constants/game-constants.js';

// Resolve an image in /public/resources by filename.
export const resource = (file) => `${GameConstants.ASSETS_PATH}/${file}`;
// Resolve an mp3 in /public/music by base name.
export const music = (name) => `${GameConstants.MUSIC_PATH}/${name}.mp3`;

/*
 * Animation timing, ported verbatim from the original assets/animation.js.
 * In the original each "frame" was a cropped sprite blitted to the canvas.
 * Here a frame is just an index; SpriteAnimation maps that index onto a CSS
 * background-position so the same sheet renders as HTML.
 */
export class Animation {
    constructor(frameCount, speed) {
        this.frameCount = frameCount;
        this.speed = speed;
        this.index = 0;
        this.timer = 0;
        this.lastTime = Date.now();
    }

    tick() {
        this.timer += Date.now() - this.lastTime;
        this.lastTime = Date.now();

        if (this.timer >= this.speed) {
            this.index += 1;
            this.timer = 0;

            if (this.index >= this.frameCount) {
                this.index = 0;
            }
        }
    }

    reset() {
        this.index = 0;
        this.timer = 0;
        this.lastTime = Date.now();
    }
}

/*
 * Describes a horizontal sprite sheet and produces the CSS needed to show one
 * frame inside an element of (displayW x displayH). Frames are laid out left to
 * right, all the same size, matching how the original createAnimationFor()
 * cropped sheets.
 */
export class SpriteSheet {
    constructor({ file, frameW, frameH, frameCount = 1 }) {
        this.url = resource(file);
        this.frameW = frameW;
        this.frameH = frameH;
        this.frameCount = frameCount;
    }

    // Returns a style patch to display `index` scaled into displayW x displayH.
    frameStyle(index, displayW, displayH) {
        const scaleX = displayW / this.frameW;
        const scaleY = displayH / this.frameH;

        return {
            backgroundImage: `url("${this.url}")`,
            backgroundSize: `${this.frameW * this.frameCount * scaleX}px ${this.frameH * scaleY}px`,
            backgroundPosition: `-${index * this.frameW * scaleX}px 0`,
        };
    }

    applyFrame(el, index, displayW, displayH) {
        const s = this.frameStyle(index, displayW, displayH);
        el.style.backgroundImage = s.backgroundImage;
        el.style.backgroundSize = s.backgroundSize;
        el.style.backgroundPosition = s.backgroundPosition;
    }
}

// Sprite sheets used by the port (dimensions taken from the original assets.js).
export const Sheets = {
    boot: new SpriteSheet({
        file: 'jam-os-bootup.png',
        frameW: GameConstants.SCREEN_WIDTH,
        frameH: GameConstants.SCREEN_HEIGHT,
        frameCount: 10,
    }),
    emailLoading: new SpriteSheet({
        file: 'email.png',
        frameW: GameConstants.ICON_WIDTH,
        frameH: GameConstants.ICON_HEIGHT,
        frameCount: 10,
    }),
    footageLoading: new SpriteSheet({
        file: 'footage.png',
        frameW: GameConstants.ICON_WIDTH,
        frameH: GameConstants.ICON_HEIGHT,
        frameCount: 64,
    }),
    settingsLoading: new SpriteSheet({
        file: 'settings-cog.png',
        frameW: GameConstants.ICON_WIDTH,
        frameH: GameConstants.ICON_HEIGHT,
        frameCount: 8,
    }),
    codeManLoading: new SpriteSheet({
        file: 'code-man.png',
        frameW: GameConstants.ICON_WIDTH,
        frameH: GameConstants.ICON_HEIGHT,
        frameCount: 8,
    }),
    radio: new SpriteSheet({
        file: 'radio.png',
        frameW: GameConstants.RADIO_WIDTH,
        frameH: GameConstants.RADIO_HEIGHT,
        frameCount: 4,
    }),
    wallpaper: new SpriteSheet({
        file: 'wall-paper-tear.png',
        frameW: 192,
        frameH: 192,
        frameCount: 5,
    }),
    bigFootagePlay: new SpriteSheet({
        file: 'big-footage.png',
        frameW: GameConstants.SCREEN_WIDTH,
        frameH: GameConstants.SCREEN_HEIGHT,
        frameCount: 1,
    }),
};

// Footage incident clips (18 frames each, screen-sized), keyed by video id.
const footageClip = (file) => new SpriteSheet({
    file,
    frameW: GameConstants.SCREEN_WIDTH,
    frameH: GameConstants.SCREEN_HEIGHT,
    frameCount: 18,
});

export const FootageClips = {
    johnDies: footageClip('john-dies.png'),
    johnLives: footageClip('john-lives.png'),
    oliviaDies: footageClip('olivia-dies.png'),
    oliviaLives: footageClip('olivia-lives.png'),
    peterDies: footageClip('peter-dies.png'),
    peterLives: footageClip('peter-lives.png'),
};

// Static single-frame icons (first frame of each sheet).
export const Icons = {
    [GameConstants.APPS.EMAIL]: { sheet: Sheets.emailLoading },
    [GameConstants.APPS.FOOTAGE]: { sheet: Sheets.footageLoading },
    [GameConstants.APPS.SETTINGS]: { sheet: Sheets.settingsLoading },
    [GameConstants.APPS.CODE_MAN]: { sheet: Sheets.codeManLoading },
    [GameConstants.APPS.THE_CORE]: { file: 'the-core-icon.png' },
    [GameConstants.APPS.ME_MYSELF_I]: { file: 'me-myself-and-i-icon.png' },
    [GameConstants.APPS.THE_CODERS_GAME]: { file: 'the-coders-game-icon.png' },
};

// The loading animation used by each app while it opens.
export const LoadingSheets = {
    [GameConstants.APPS.EMAIL]: { sheet: Sheets.emailLoading, speed: 120 },
    [GameConstants.APPS.FOOTAGE]: { sheet: Sheets.footageLoading, speed: 16 },
    [GameConstants.APPS.SETTINGS]: { sheet: Sheets.settingsLoading, speed: 160 },
    [GameConstants.APPS.CODE_MAN]: { sheet: Sheets.codeManLoading, speed: 160 },
};
