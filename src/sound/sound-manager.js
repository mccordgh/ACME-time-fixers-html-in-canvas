import { music } from '../engine/assets.js';

/*
 * Ported from sounds/sound-manager.js. Two channels (music/sfx); sources map to
 * mp3s under /public/music. Adds a global mute honoured by play().
 */
export class SoundManager {
    constructor(handler) {
        this.handler = handler;
        this.muted = false;

        this.channels = {
            music: new Audio(),
            sfx: new Audio(),
        };

        this.sources = {
            bgm: { type: 'music', source: music('bgm'), loops: true },
            station1: { type: 'music', source: music('station1'), loops: true },
            station2: { type: 'music', source: music('station2'), loops: true },
            station3: { type: 'music', source: music('station3'), loops: true },
            phoneRinging: { type: 'sfx', source: music('phone-ringing'), loops: false },
            dialing: { type: 'sfx', source: music('dialing'), loops: false },
            speak1: { type: 'sfx', source: music('speak-1'), loops: false },
            speak2: { type: 'sfx', source: music('speak-2'), loops: false },
            speak3: { type: 'sfx', source: music('speak-3'), loops: false },
            roboSpeak1: { type: 'sfx', source: music('robo-speak-1'), loops: false },
            roboSpeak2: { type: 'sfx', source: music('robo-speak-2'), loops: false },
            roboSpeak3: { type: 'sfx', source: music('robo-speak-3'), loops: false },
        };
    }

    getChannelByType(type) {
        return type === 'music' ? this.channels.music : this.channels.sfx;
    }

    setMuted(muted) {
        this.muted = muted;
        this.channels.music.muted = muted;
        this.channels.sfx.muted = muted;
    }

    initSound(source, volume) {
        const sound = this.getChannelByType(source.type);

        sound.pause();
        sound.currentTime = 0;
        sound.src = source.source;
        sound.loop = source.loops;
        sound.volume = volume;
        sound.muted = this.muted;

        return sound;
    }

    speak(isRobot = false) {
        if (isRobot) {
            this.play(`roboSpeak${window.rndInt(1, 3)}`, 0.35);
        } else {
            this.play(`speak${window.rndInt(1, 3)}`, 0.2);
        }
    }

    play(name, volume = 0.8) {
        const source = this.sources[name];
        if (!source) {
            throw new Error(`Sound with name "${name}" not found.`);
        }

        const sound = this.initSound(source, volume);
        // play() may reject before a user gesture; that's fine, swallow it.
        const p = sound.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
        return sound;
    }
}
