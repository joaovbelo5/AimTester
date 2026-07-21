export class AudioManager {
    constructor(camera, settings) {
        this.settings = settings;
        
        // Criação do contexto de áudio
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        this.audioContext = new AudioContext();
        
        // Nó mestre de volume
        this.masterGain = this.audioContext.createGain();
        this.masterGain.connect(this.audioContext.destination);
        
        this.updateVolume();

        window.addEventListener('settingsChanged', () => {
            this.updateVolume();
        });
        
        // Resume o contexto de áudio na primeira interação do usuário (Política dos navegadores)
        const resumeAudio = () => {
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            document.removeEventListener('mousedown', resumeAudio);
        };
        document.addEventListener('mousedown', resumeAudio);
    }

    updateVolume() {
        if (this.settings) {
            const vol = this.settings.get('volume') / 100;
            this.masterGain.gain.value = vol;
        }
    }

    playHitSound(combo = 0) {
        if (this.audioContext.state === 'suspended') return;

        const osc = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        // Escala de tom: Aumenta a frequência baseada no combo
        const baseFreq = 880;
        const pitchMultiplier = Math.min(2.0, 1.0 + (combo * 0.05));
        osc.frequency.setValueAtTime(baseFreq * pitchMultiplier, this.audioContext.currentTime);
        osc.type = 'sine';

        // Envelope (rápido ataque e decay rápido)
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(1, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);

        osc.connect(gainNode);
        gainNode.connect(this.masterGain);

        osc.start(this.audioContext.currentTime);
        osc.stop(this.audioContext.currentTime + 0.2);
    }

    playMissSound() {
        if (this.audioContext.state === 'suspended') return;

        const osc = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        // Som grave e abafado
        osc.frequency.setValueAtTime(150, this.audioContext.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, this.audioContext.currentTime + 0.1);
        osc.type = 'square';

        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, this.audioContext.currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.15);

        // Filtro para deixar mais "macio/abafado"
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.masterGain);

        osc.start(this.audioContext.currentTime);
        osc.stop(this.audioContext.currentTime + 0.2);
    }

    playUIClick() {
        if (this.audioContext.state === 'suspended') return;

        const osc = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        osc.frequency.setValueAtTime(1200, this.audioContext.currentTime);
        osc.type = 'triangle';

        // Tique super rápido
        gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.005);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.05);

        osc.connect(gainNode);
        gainNode.connect(this.masterGain);

        osc.start(this.audioContext.currentTime);
        osc.stop(this.audioContext.currentTime + 0.1);
    }
}
