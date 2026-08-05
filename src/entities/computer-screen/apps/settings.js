import { AppIcon } from '../app-icon.js';
import { BasicWindow } from './basic-app.js';
import { GameConstants } from '../../../constants/game-constants.js';

/*
 * Ported from settings/settings.js + settings-window.js + settings-window-item.js.
 * Three settings, hidden until revealed by a Code Man code. Checking a revealed
 * setting "intervenes" for that victim (footageManager.interveneClue), which
 * swaps their footage from death to alive.
 */
export class Settings extends AppIcon {
    constructor(handler) {
        super(handler, GameConstants.APPS.SETTINGS);

        this.settings = [
            { number: 3731, clueNumber: 1, hidden: true, label: 'Piano Hammer', checked: false, toggled: false },
            { number: 9182, clueNumber: 2, hidden: true, label: 'UFO Intervention', checked: false, toggled: false },
            { number: 8742, clueNumber: 3, hidden: true, label: 'Kamikaze Bird', checked: false, toggled: false },
        ];
    }

    // Reveal setting n (1-based). Returns false if already revealed.
    showSetting(number) {
        const setting = this.settings[number - 1];
        if (setting.hidden === false) return false;
        setting.hidden = false;
        return true;
    }

    appLoaded() {
        this.window = this.handler.getEntityManager().addEntity(
            new SettingsWindow(this.handler, this.settings, () => this._onClose()),
        );
    }

    _onClose() {
        this.getComputer().activeAppName = null;
        this.window = null;
    }
}

class SettingsWindow extends BasicWindow {
    constructor(handler, settings, onClose) {
        super(handler, 'Settings', '', onClose, { width: 460, height: 360 });
        this.type = GameConstants.TYPES.SETTINGS_ITEMS;
        this.settings = settings;
        this._render();
    }

    _render() {
        this.bodyEl.innerHTML = '';
        this.settings.forEach((setting) => {
            const row = document.createElement('div');
            row.className = 'settings__row';

            if (setting.hidden) {
                row.innerHTML = `<span style="opacity:.6">[missing setting #${setting.number}]</span>`;
                this.bodyEl.appendChild(row);
                return;
            }

            row.classList.add('clickable');
            const box = document.createElement('span');
            box.className = 'settings__checkbox';
            box.textContent = setting.checked ? '✓' : '';
            const label = document.createElement('span');
            label.textContent = setting.label;
            row.appendChild(box);
            row.appendChild(label);

            row.addEventListener('click', () => this._toggle(setting, box));
            this.bodyEl.appendChild(row);
        });
    }

    _toggle(setting, box) {
        if (setting.hidden || setting.toggled) return;
        setting.toggled = true;
        setting.checked = !setting.checked;
        box.textContent = setting.checked ? '✓' : '';
        this.handler.getFootageManager().interveneClue(setting.clueNumber);
    }
}
