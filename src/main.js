import { Game } from './engine/game.js';
import { createRenderer, drawElementSupported } from './engine/renderer.js';

// Small RNG helpers the original exposed globally (used by telephone + sound).
window.rndIndex = (nums) => nums[Math.floor(Math.random() * nums.length)];
window.rndInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const stage = document.getElementById('stage');
const canvas = document.getElementById('game');
const overlay = document.getElementById('dom-overlay');

const renderer = createRenderer({ stage, canvas, overlay });

setupBanner();

const game = new Game(renderer);
game.run();

// Debug handle (harmless): lets tooling inspect the live game/renderer.
window.__acme = { game, renderer };

function setupBanner() {
    const banner = document.getElementById('api-banner');
    const text = banner.querySelector('.api-banner__text');
    const close = banner.querySelector('.api-banner__close');

    if (drawElementSupported()) {
        // Real HTML-in-Canvas path is live — no banner needed.
        console.info('[ACME] HTML-in-Canvas active: rendering via ctx.drawElementImage().');
        return;
    }

    text.innerHTML =
        'Running in <strong>DOM-fallback</strong> mode — the game is fully playable. '
        + 'To see it composited through the experimental HTML-in-Canvas API '
        + '(<code>ctx.drawElementImage</code>), open in Chrome Canary or Brave and enable '
        + '<code>chrome://flags/#canvas-draw-element</code>.';
    banner.hidden = false;
    close.addEventListener('click', () => { banner.hidden = true; });

    console.info('[ACME] HTML-in-Canvas not detected: using DOM-fallback renderer.');
}
