import { Engine } from './engine.js';
import { UIManager } from './ui.js';
import { SettingsManager } from './settings.js';
import { StatsManager } from './stats.js';

// Função de inicialização
function init() {
    console.log("Inicializando Aim Lab Clone...");
    
    // Instancia o Gerenciador de Configurações
    const settings = new SettingsManager();
    const stats = new StatsManager();

    // Instancia a Engine principal do jogo
    const engine = new Engine(settings);
    
    // Instancia o Gerenciador de Interface
    const ui = new UIManager(engine, settings, stats);
    engine.setUI(ui);
    ui.init();
    
    // Inicia a Engine
    engine.start();
}

// Garante que o DOM carregue antes de iniciar
document.addEventListener('DOMContentLoaded', init);
