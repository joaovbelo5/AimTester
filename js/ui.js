export class UIManager {
    constructor(engine, settings, stats) {
        this.engine = engine;
        this.settings = settings;
        this.stats = stats;
        
        // Elementos do DOM
        this.uiLayer = document.getElementById('ui-layer');
        this.mainMenu = document.getElementById('main-menu');
        this.hudLayer = document.getElementById('hud-layer');
        this.scoreDisplay = document.getElementById('hud-score');
        this.timerDisplay = document.getElementById('hud-timer');
        this.hitsDisplay = document.getElementById('hud-hits');
        this.missesDisplay = document.getElementById('hud-misses');
        
        // Botões principais
        this.btnPlay = document.getElementById('btn-play');
        this.isMenuOpen = true;

        // Elementos de Configuração
        this.settingsPanel = document.getElementById('settings-panel');
        this.btnSettings = document.getElementById('btn-settings');
        this.btnCloseSettings = document.getElementById('btn-close-settings');
        
        // Elementos de Profile
        this.btnProfile = document.getElementById('btn-profile');
        this.profilePanel = document.getElementById('profile-panel');
        this.btnCloseProfile = document.getElementById('btn-close-profile');
        
        // Elementos de Estatísticas
        this.btnStats = document.getElementById('btn-stats');
        this.statsPanel = document.getElementById('stats-panel');
        this.btnCloseStats = document.getElementById('btn-close-stats');
        this.statsList = document.getElementById('stats-history-list');
        
        // Elementos de Customização
        this.btnCustom = document.getElementById('btn-custom');
        this.customPanel = document.getElementById('custom-panel');
        this.btnCloseCustom = document.getElementById('btn-close-custom');
        
        this.chSizeSlider = document.getElementById('ch-size-slider');
        this.chSizeValue = document.getElementById('ch-size-value');
        this.chColorInput = document.getElementById('ch-color-input');
        this.chShapeSelect = document.getElementById('ch-shape-select');
        this.crosshair = document.getElementById('crosshair');
        
        // Inputs
        this.sensSlider = document.getElementById('sens-slider');
        this.sensValue = document.getElementById('sens-value');
        this.fovSlider = document.getElementById('fov-slider');
        this.fovValue = document.getElementById('fov-value');
        this.volSlider = document.getElementById('vol-slider');
        this.volValue = document.getElementById('vol-value');

        // Elementos de Resultados
        this.resultsScreen = document.getElementById('results-screen');
        this.resScore = document.getElementById('res-score');
        this.resAcc = document.getElementById('res-acc');
        this.resTtk = document.getElementById('res-ttk');
        this.btnPlayAgain = document.getElementById('btn-play-again');
        this.btnBackMenu = document.getElementById('btn-back-menu');

        this.setupEventListeners();
        this.loadInitialSettings();
    }

    setupEventListeners() {
        this.btnPlay.addEventListener('click', () => this.startGame());
        
        // Abre e fecha Settings
        this.btnSettings.addEventListener('click', () => {
            this.closeAllPanels();
            this.settingsPanel.classList.add('active');
        });
        
        this.btnCloseSettings.addEventListener('click', () => {
            this.settingsPanel.classList.remove('active');
        });

        // Abre e fecha Profile
        this.btnProfile.addEventListener('mousedown', () => {
            this.closeAllPanels();
            this.updateProfilePanel();
            this.profilePanel.classList.add('active');
        });
        
        this.btnCloseProfile.addEventListener('click', () => {
            this.profilePanel.classList.remove('active');
        });
        
        // Abre e fecha Stats
        this.btnStats.addEventListener('click', () => {
            this.closeAllPanels();
            this.updateStatsList();
            this.statsPanel.classList.add('active');
        });
        
        this.btnCloseStats.addEventListener('click', () => {
            this.statsPanel.classList.remove('active');
        });
        
        // Abre e fecha Custom
        this.btnCustom.addEventListener('click', () => {
            this.closeAllPanels();
            this.customPanel.classList.add('active');
        });
        
        this.btnCloseCustom.addEventListener('click', () => {
            this.customPanel.classList.remove('active');
        });

        // Botões da Tela de Resultados
        this.btnPlayAgain.addEventListener('click', () => {
            this.hideResults();
            this.startGame();
        });

        this.btnBackMenu.addEventListener('click', () => {
            this.hideResults();
            this.showMenu();
        });

        // Eventos dos sliders de configuração
        this.sensSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            this.sensValue.innerText = val.toFixed(4);
            this.settings.set('sensitivity', val);
        });

        this.fovSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            this.fovValue.innerText = val;
            this.settings.set('fov', val);
        });

        this.volSlider.addEventListener('input', (e) => {
            const val = parseInt(e.target.value);
            this.volValue.innerText = val;
            this.settings.set('volume', val);
        });

        // Eventos Custom
        this.chSizeSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            this.chSizeValue.innerText = val + 'px';
            document.documentElement.style.setProperty('--ch-size', val + 'px');
            this.settings.set('chSize', val);
        });

        this.chColorInput.addEventListener('input', (e) => {
            const val = e.target.value;
            document.documentElement.style.setProperty('--ch-color', val);
            this.settings.set('chColor', val);
        });

        this.chShapeSelect.addEventListener('change', (e) => {
            const val = e.target.value;
            this.crosshair.className = 'shape-' + val;
            this.settings.set('chShape', val);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (this.settingsPanel.classList.contains('active')) {
                    this.settingsPanel.classList.remove('active');
                } else if (this.statsPanel.classList.contains('active')) {
                    this.statsPanel.classList.remove('active');
                } else if (this.customPanel.classList.contains('active')) {
                    this.customPanel.classList.remove('active');
                } else if (this.profilePanel.classList.contains('active')) {
                    this.profilePanel.classList.remove('active');
                } else if (!this.isMenuOpen) {
                    if (this.engine && this.engine.gameMode) {
                        this.engine.gameMode.abort();
                    }
                    this.showMenu();
                }
            }
        });

        // Adiciona som de UI a todos os botões do menu
        const buttons = document.querySelectorAll('.menu-btn, .close-btn');
        buttons.forEach(b => {
            b.addEventListener('mousedown', () => {
                if (this.engine && this.engine.audioManager) {
                    this.engine.audioManager.playUIClick();
                }
            });
        });
    }

    loadInitialSettings() {
        // Preenche os sliders com os valores carregados
        this.sensSlider.value = this.settings.get('sensitivity');
        this.sensValue.innerText = this.settings.get('sensitivity').toFixed(4);

        this.fovSlider.value = this.settings.get('fov');
        this.fovValue.innerText = this.settings.get('fov');

        this.volSlider.value = this.settings.get('volume');
        this.volValue.innerText = this.settings.get('volume');
        
        // Custom
        const chSize = this.settings.get('chSize') || '6';
        const chColor = this.settings.get('chColor') || '#00ff00';
        const chShape = this.settings.get('chShape') || 'dot';

        this.chSizeSlider.value = chSize;
        this.chSizeValue.innerText = chSize + 'px';
        document.documentElement.style.setProperty('--ch-size', chSize + 'px');

        this.chColorInput.value = chColor;
        document.documentElement.style.setProperty('--ch-color', chColor);

        this.chShapeSelect.value = chShape;
        this.crosshair.className = 'shape-' + chShape;
        
        // Tempo de Partida
        const durationSelect = document.getElementById('game-duration-select');
        const durationCustom = document.getElementById('game-duration-custom');
        
        if (durationSelect && durationCustom) {
            const savedDuration = this.settings.get('gameDuration') || 60;
            const standardOptions = ['15', '30', '45', '60'];
            
            if (standardOptions.includes(savedDuration.toString())) {
                durationSelect.value = savedDuration.toString();
                durationCustom.style.display = 'none';
            } else {
                durationSelect.value = 'custom';
                durationCustom.value = savedDuration;
                durationCustom.style.display = 'block';
            }
            
            durationSelect.addEventListener('change', (e) => {
                if (e.target.value === 'custom') {
                    durationCustom.style.display = 'block';
                    this.settings.set('gameDuration', durationCustom.value);
                } else {
                    durationCustom.style.display = 'none';
                    this.settings.set('gameDuration', e.target.value);
                }
            });
            
            durationCustom.addEventListener('input', (e) => {
                this.settings.set('gameDuration', e.target.value);
            });
        }
    }

    startGame() {
        this.closeAllPanels();
        this.hideMenu();
        // Avisar a Engine que o jogo começou, travando o ponteiro
        if (this.engine.inputManager) {
            this.engine.inputManager.lockPointer();
        }
        
        // Inicia as regras do modo de jogo selecionado
        if (this.engine.gameMode) {
            const modeSelect = document.getElementById('game-mode-select');
            if (modeSelect) {
                this.engine.gameMode.setMode(modeSelect.value);
            }
            if (this.engine.audioManager) {
                this.engine.audioManager.updateVolume();
            }
            
            const duration = parseInt(this.settings.get('gameDuration')) || 60;
            this.engine.gameMode.start(duration);
        }
    }

    hideMenu() {
        this.isMenuOpen = false;
        this.mainMenu.classList.remove('active');
        // Adiciona um blur dinâmico na cena 3D inteira? Vamos deixar no canvas
        document.getElementById('game-container').style.filter = 'none';
        
        // Exibe o HUD (mira, score)
        this.hudLayer.style.display = 'block';
    }

    closeAllPanels() {
        if (this.settingsPanel) this.settingsPanel.classList.remove('active');
        if (this.profilePanel) this.profilePanel.classList.remove('active');
        if (this.statsPanel) this.statsPanel.classList.remove('active');
        if (this.customPanel) this.customPanel.classList.remove('active');
    }

    showMenu() {
        this.isMenuOpen = true;
        this.mainMenu.classList.add('active');
        // Efeito de blur no fundo do jogo (Simula Post Processing sem pesar no WebGL)
        document.getElementById('game-container').style.filter = 'blur(8px) brightness(0.6)';
        
        // Esconde o HUD
        this.hudLayer.style.display = 'none';
    }

    showResults(score, accuracy, ttk) {
        // Salva os stats
        if (this.stats) {
            // Se tivermos implementado múltiplos modos de jogo, passar o modo correto.
            // Por enquanto, hardcode Gridshot
            const gameModeName = this.engine && this.engine.gameMode && this.engine.gameMode.modeName ? this.engine.gameMode.modeName : 'Gridshot';
            this.stats.addRoundResult(score, accuracy, ttk, gameModeName);
        }

        // Mostra o blur do menu
        document.getElementById('game-container').style.filter = 'blur(8px) brightness(0.6)';
        this.hudLayer.style.display = 'none';
        
        // Preenche dados
        this.resScore.innerText = score;
        this.resAcc.innerText = `${accuracy}%`;
        this.resTtk.innerText = `${ttk}ms`;
        
        // Mostra a tela de resultados
        this.resultsScreen.classList.add('active');
        this.isMenuOpen = true; // Para permitir escape fechar ou o mouse ficar liberado
    }

    hideResults() {
        this.resultsScreen.classList.remove('active');
    }

    // Métodos para atualizar os textos na tela
    updateScore(score, hits = 0, misses = 0) {
        if (this.scoreDisplay) {
            this.scoreDisplay.innerText = `Score: ${score}`;
        }
        if (this.hitsDisplay) {
            this.hitsDisplay.innerText = `Acertos: ${hits}`;
        }
        if (this.missesDisplay) {
            this.missesDisplay.innerText = `Erros: ${misses}`;
        }
    }

    updateTimer(seconds) {
        if (this.timerDisplay) {
            this.timerDisplay.innerText = `${seconds.toFixed(1)}s`;
        }
    }

    // Inicializa o estado visual correto ao carregar
    init() {
        this.showMenu();
    }

    updateStatsList() {
        if (!this.stats) return;
        const history = this.stats.getHistory();
        this.statsList.innerHTML = '';
        
        if (history.length === 0) {
            this.statsList.innerHTML = '<p style="color: rgba(255,255,255,0.5);">Nenhum dado registrado ainda.</p>';
            return;
        }
        
        history.forEach(item => {
            const date = new Date(item.date).toLocaleString('pt-BR');
            const el = document.createElement('div');
            el.className = 'stat-item';
            el.innerHTML = `
                <div style="margin-bottom: 5px;"><strong>${item.mode}</strong> <span style="font-size: 0.8em; color: rgba(255,255,255,0.5);">- ${date}</span></div>
                <div style="font-size: 0.9em; color: rgba(255,255,255,0.8);">Score: ${item.score} | Precisão: ${item.accuracy}% | TTK: ${item.ttk}ms</div>
            `;
            this.statsList.appendChild(el);
        });
    }

    updateProfilePanel() {
        if (!this.stats) return;
        
        const history = this.stats.getHistory();
        const profAcc = document.getElementById('prof-acc');
        const profScore = document.getElementById('prof-score');
        
        if (history.length === 0) {
            if (profAcc) profAcc.innerText = '0%';
            if (profScore) profScore.innerText = '0';
            return;
        }
        
        // Calcula médias
        let totalAcc = 0;
        let totalScore = 0;
        history.forEach(h => {
            totalAcc += parseFloat(h.accuracy) || 0;
            totalScore += parseInt(h.score) || 0;
        });
        
        const avgAcc = (totalAcc / history.length).toFixed(1);
        const avgScore = (totalScore / history.length).toFixed(0);
        
        if (profAcc) profAcc.innerText = `${avgAcc}%`;
        if (profScore) profScore.innerText = avgScore;
        
        // Chart.js
        const ctx = document.getElementById('statsChart');
        if (!ctx) return;
        
        // Destroi gráfico antigo se existir
        if (this.statsChartInstance) {
            this.statsChartInstance.destroy();
        }
        
        // Prepara dados do mais antigo para o mais novo
        const reversedHistory = [...history].reverse();
        const labels = reversedHistory.map((_, i) => `P${i+1}`);
        const dataAcc = reversedHistory.map(h => parseFloat(h.accuracy) || 0);
        
        // Verifica se Chart está definido (CDN pode não ter carregado em conexões ruins)
        if (typeof Chart !== 'undefined') {
            this.statsChartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Precisão (%)',
                        data: dataAcc,
                        borderColor: '#00ff00',
                        backgroundColor: 'rgba(0, 255, 0, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100,
                            grid: { color: 'rgba(255,255,255,0.1)' },
                            ticks: { color: 'rgba(255,255,255,0.7)' }
                        },
                        x: {
                            grid: { color: 'rgba(255,255,255,0.1)' },
                            ticks: { color: 'rgba(255,255,255,0.7)' }
                        }
                    },
                    plugins: {
                        legend: {
                            labels: { color: 'rgba(255,255,255,0.9)' }
                        }
                    }
                }
            });
        }
    }
}
