import { AppIcon } from '../app-icon.js';
import { Entity } from '../../../engine/entity.js';
import { GameConstants } from '../../../constants/game-constants.js';
import { emailCopy } from '../../../content/email-copy.js';

/*
 * Email app. Ported from computer-apps/email/*. The icon shows a flashing NEW!
 * badge when there is unread mail; opening it shows the inbox window; opening an
 * email shows the reader and (if the email unlocks an app) unlocks it via the
 * EmailManager. Closing the window returns to the desktop.
 */
export class Email extends AppIcon {
    constructor(handler) {
        super(handler, GameConstants.APPS.EMAIL);

        this.emails = [
            makeEmail(emailCopy.first, GameConstants.APPS.FOOTAGE),
            makeEmail(emailCopy.phoneHint),
        ];

        this.newEmail = true;
        this._updateBadge();
    }

    _updateBadge() {
        if (this.newEmail && !this.badgeEl) {
            this.badgeEl = document.createElement('div');
            this.badgeEl.className = 'app-icon__badge';
            this.badgeEl.textContent = 'NEW!';
            this.el.appendChild(this.badgeEl);
        } else if (!this.newEmail && this.badgeEl) {
            this.badgeEl.remove();
            this.badgeEl = null;
        }
    }

    addEmail(name) {
        const copy = emailCopy[name];
        if (!copy) throw new Error(`No email by name ${name} found in emailCopy`);

        let unlocks;
        switch (name) {
            case 'second': unlocks = GameConstants.APPS.CODE_MAN; break;
            case 'easterEggs':
                unlocks = [GameConstants.APPS.THE_CORE, GameConstants.APPS.ME_MYSELF_I, GameConstants.APPS.THE_CODERS_GAME];
                break;
            case 'third': unlocks = null; break;
            default: unlocks = null;
        }

        this.emails.push(makeEmail(copy, unlocks));
        this.newEmail = true;
        this._updateBadge();
    }

    // Opens the inbox window (called by AppIcon after the loading animation).
    appLoaded() {
        this.newEmail = false;
        this._updateBadge();

        this.window = this.handler.getEntityManager().addEntity(
            new EmailWindow(this.handler, this.emails, () => this._onWindowClosed()),
        );
    }

    _onWindowClosed() {
        this.getComputer().activeAppName = null;
        this.window = null;
    }
}

function makeEmail(copy, unlocks = null) {
    return { sender: copy.sender, subject: copy.subject, text: copy.text, unlocks, isRead: false };
}

/*
 * The inbox + reader as a single windowed view. Ported behaviour from
 * email-inbox.js / email-inbox-item.js / big-email.js, expressed as HTML.
 */
class EmailWindow extends Entity {
    constructor(handler, emails, onClose) {
        super(handler, 0, 0);
        this.type = GameConstants.TYPES.EMAIL_ITEMS;
        this.zLayer = 3; // app windows sit above desktop icons
        this.emails = emails;
        this.onClose = onClose;

        this._buildEl();
        this._showInbox();
    }

    _buildEl() {
        const el = this.createEl('div', 'view');
        el.style.width = `${GameConstants.GAME_WIDTH}px`;
        el.style.height = `${GameConstants.GAME_HEIGHT}px`;

        // Dimmed scrim over the desktop (matches drawFadedBackground).
        el.innerHTML = `
            <div class="dialogue-scrim" style="position:absolute;left:0;top:0;"></div>
            <div class="window" style="position:absolute;left:128px;top:48px;width:768px;height:672px;">
                <div class="window__titlebar">
                    <span>Email — Inbox</span>
                    <button type="button" class="window__close" aria-label="Close">✕</button>
                </div>
                <div class="window__body"></div>
            </div>`;

        this.bodyEl = el.querySelector('.window__body');
        this.titleEl = el.querySelector('.window__titlebar span');
        el.querySelector('.window__close').addEventListener('click', () => this.close());
    }

    _showInbox() {
        this.titleEl.textContent = 'Email — Inbox';
        this.bodyEl.innerHTML = '';

        this.emails.forEach((email, i) => {
            const row = document.createElement('div');
            row.className = 'inbox__row';
            row.innerHTML = `<span class="inbox__sender">${escapeHtml(email.sender)}</span>`
                + `<span class="inbox__subject">${escapeHtml(email.subject)}${email.isRead ? '' : ' •'}</span>`;
            row.addEventListener('click', () => this._openEmail(email));
            this.bodyEl.appendChild(row);
        });
    }

    _openEmail(email) {
        email.isRead = true;
        this.titleEl.textContent = `Email — ${email.sender}`;

        this.bodyEl.innerHTML = `
            <div class="email__meta">
                <div><span class="label">From:</span> ${escapeHtml(email.sender)}</div>
                <div><span class="label">Subject:</span> ${escapeHtml(email.subject)}</div>
            </div>
            <div class="email__body">${email.text.map(escapeHtml).join('\n')}</div>
            <button type="button" class="email__back">← Back to inbox</button>`;

        this.bodyEl.querySelector('.email__back').addEventListener('click', () => this._showInbox());

        if (email.unlocks) {
            this.handler.getEmailManager().unlockApp(email.unlocks);
        }
    }

    close() {
        this.onClose();
        this.destroySelf();
    }
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
