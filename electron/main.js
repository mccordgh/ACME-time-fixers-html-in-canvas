'use strict';

const { app, BrowserWindow, protocol } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');

// index.html + src/ + public/ + styles/ live one level up from this file.
const APP_ROOT = path.join(__dirname, '..');

/*
 * Force-enable the experimental HTML-in-Canvas feature in the bundled Chromium.
 * A chrome://flags entry maps to a Chromium runtime feature that can also be
 * toggled with a startup switch — which is what we do here so every user gets
 * it without touching chrome://flags. The exact token can differ between
 * Chromium versions, so we set the likely names plus the broad experimental
 * switch; the game's own feature detection (banner hidden === it worked)
 * confirms which one took effect.
 */
app.commandLine.appendSwitch('enable-blink-features', 'CanvasDrawElement');
app.commandLine.appendSwitch('enable-features', 'CanvasDrawElement');
app.commandLine.appendSwitch('enable-experimental-web-platform-features');

// A custom standard+secure scheme gives the page a real origin, so ES modules
// load (they're blocked over file://) and it counts as a secure context.
protocol.registerSchemesAsPrivileged([
    { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

const MIME = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ico': 'image/x-icon',
};

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 980,
        backgroundColor: '#000000',
        title: 'ACME Time Fixers',
        webPreferences: { contextIsolation: true, nodeIntegration: false },
    });

    win.loadURL('app://local/index.html');

    // Handy for verifying the flag in the test build (Ctrl+Shift+I also works).
    if (process.env.ACME_DEVTOOLS) win.webContents.openDevTools({ mode: 'detach' });

    console.log(`[ACME] Electron ${process.versions.electron} / Chromium ${process.versions.chrome}`);

    // Report whether the experimental feature actually turned on.
    win.webContents.on('did-finish-load', async () => {
        try {
            const ok = await win.webContents.executeJavaScript(
                "'drawElementImage' in CanvasRenderingContext2D.prototype",
            );
            console.log(`[ACME] drawElementImage supported: ${ok}`);
        } catch (err) {
            console.log('[ACME] support check failed:', err && err.message);
        }
    });
}

app.whenReady().then(() => {
    protocol.handle('app', async (request) => {
        let rel = decodeURIComponent(new URL(request.url).pathname);
        if (rel === '/' || rel === '') rel = '/index.html';

        const full = path.normalize(path.join(APP_ROOT, rel));
        if (!full.startsWith(APP_ROOT)) return new Response('Forbidden', { status: 403 });

        try {
            const data = await fs.readFile(full);
            const type = MIME[path.extname(full).toLowerCase()] || 'application/octet-stream';
            return new Response(data, { headers: { 'content-type': type } });
        } catch {
            return new Response('Not found', { status: 404 });
        }
    });

    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});
