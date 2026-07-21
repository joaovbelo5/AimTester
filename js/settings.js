export class SettingsManager {
    constructor() {
        this.storageKey = 'aimlab_clone_settings';
        
        // Configurações padrão
        this.currentSettings = {
            sensitivity: 0.002, // Sensibilidade do mouse
            fov: 90,           // Campo de visão
            volume: 50         // Volume do som (0 a 100)
        };
        
        this.loadSettings();
    }

    loadSettings() {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Mescla com as configurações padrão para garantir que chaves novas existam
                this.currentSettings = { ...this.currentSettings, ...parsed };
            } catch (e) {
                console.error("Erro ao ler configurações salvas.", e);
            }
        }
    }

    saveSettings() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.currentSettings));
        // Dispara um evento para avisar as outras classes que algo mudou
        window.dispatchEvent(new Event('settingsChanged'));
    }

    get(key) {
        return this.currentSettings[key];
    }

    set(key, value) {
        this.currentSettings[key] = value;
        this.saveSettings();
    }
}
