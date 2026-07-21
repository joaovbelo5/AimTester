export class StatsManager {
    constructor() {
        this.storageKey = 'aimlab_clone_stats';
        this.stats = this.loadStats();
    }

    loadStats() {
        const data = localStorage.getItem(this.storageKey);
        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    return parsed;
                }
            } catch (e) {
                console.error("Erro ao carregar stats", e);
            }
        }
        return [];
    }

    saveStats() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.stats));
    }

    addRoundResult(score, accuracy, ttk, mode = 'Gridshot') {
        const result = {
            date: new Date().toISOString(),
            mode: mode,
            score: score,
            accuracy: accuracy,
            ttk: ttk
        };
        
        this.stats.unshift(result); // Adiciona no início
        
        // Mantém apenas os últimos 50 resultados para não pesar
        if (this.stats.length > 50) {
            this.stats.pop();
        }
        
        this.saveStats();
    }

    getHistory() {
        return this.stats;
    }
}
