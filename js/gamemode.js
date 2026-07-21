import * as THREE from 'three';

export class GameMode {
    constructor(targetManager, uiManager, inputManager, audioManager) {
        this.targetManager = targetManager;
        this.uiManager = uiManager;
        this.inputManager = inputManager;
        this.audioManager = audioManager;

        this.modeName = 'Gridshot';
        
        // Regras do modo
        this.maxTargetsOnScreen = 3;
        this.gameDuration = 60; // 60 segundos
        this.spiderShotCenter = true;
        
        // Estado da partida
        this.isPlaying = false;
        this.timeRemaining = 0;
        this.score = 0;
        this.hits = 0;
        this.shots = 0;
    }

    setMode(modeName) {
        this.modeName = modeName;
        this.isTrackingMode = false;
        if (modeName === 'Gridshot') {
            this.maxTargetsOnScreen = 3;
        } else if (modeName === 'SpiderShot') {
            this.maxTargetsOnScreen = 1;
            this.spiderShotCenter = true;
        } else if (modeName === 'MicroShot') {
            this.maxTargetsOnScreen = 3;
        } else if (modeName === 'Spheretrack') {
            this.maxTargetsOnScreen = 1;
            this.isTrackingMode = true;
        }
    }

    start(duration = 60) {
        // Reseta atributos
        this.isPlaying = true;
        this.gameDuration = duration;
        this.timeRemaining = this.gameDuration;
        this.score = 0;
        this.hits = 0;
        this.shots = 0;
        this.totalTtk = 0;
        this.combo = 0;

        // Limpa alvos antigos
        this.clearAllTargets();

        // Spawna os alvos iniciais
        for (let i = 0; i < this.maxTargetsOnScreen; i++) {
            this.spawnRandomTarget();
        }

        // Atualiza UI Inicial
        this.uiManager.updateScore(this.score, this.hits, (this.shots - this.hits));
        this.uiManager.updateTimer(this.timeRemaining);
    }

    update(deltaTime) {
        if (!this.isPlaying) return;

        this.timeRemaining -= deltaTime;

        // Verifica fim de jogo
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.end();
        }
        
        // Movimentação do Tracking Mode
        if (this.isTrackingMode && this.isPlaying) {
            const meshes = this.targetManager.getTargetMeshes();
            meshes.forEach(mesh => {
                if (mesh.userData.velocity) {
                    mesh.position.addScaledVector(mesh.userData.velocity, deltaTime);
                    
                    // Quicar nas bordas
                    if (mesh.position.x > 6 || mesh.position.x < -6) {
                        mesh.userData.velocity.x *= -1;
                        mesh.position.x = Math.max(-6, Math.min(6, mesh.position.x));
                        mesh.userData.directionTimer = 1.0 + Math.random() * 2.0;
                    }
                    
                    // Mudança suave e temporizada de direção
                    if (mesh.userData.directionTimer) {
                        mesh.userData.directionTimer -= deltaTime;
                        if (mesh.userData.directionTimer <= 0) {
                            mesh.userData.velocity.x *= -1;
                            mesh.userData.directionTimer = 1.0 + Math.random() * 2.0;
                        }
                    }
                }
            });
        }

        this.uiManager.updateTimer(this.timeRemaining);
    }

    onShoot(result) {
        if (!this.isPlaying) return;
        
        this.shots++;
        
        if (result && result.hit) {
            this.hits++;
            this.combo++;
            this.score += 100;
            this.totalTtk += result.ttk || 0;
            
            // Toca o som de Hit
            if (this.audioManager) {
                this.audioManager.playHitSound(this.combo);
            }
            
            this.spawnRandomTarget(); // Spawna um novo imediatamente para substituir o destruído
        } else if (result && !result.hit) {
            // Errou
            this.combo = 0;
            if (this.audioManager) {
                this.audioManager.playMissSound();
            }
        }
        
        this.uiManager.updateScore(this.score, this.hits, (this.shots - this.hits));
    }

    spawnRandomTarget() {
        let x = 0, y = 3, z = -6; 
        let scale = 1; 
        
        if (this.modeName === 'Gridshot') {
            x = (Math.random() - 0.5) * 8; // De -4 a 4
            y = 1 + (Math.random() * 4);   // De 1 a 5 de altura
            z = -6;
        } else if (this.modeName === 'SpiderShot') {
            if (this.spiderShotCenter) {
                x = 0; y = 3; z = -6; 
                this.spiderShotCenter = false;
            } else {
                const angle = Math.random() * Math.PI * 2;
                const distance = 3 + Math.random() * 3; // de 3 a 6
                x = Math.cos(angle) * distance;
                y = 3 + Math.sin(angle) * distance;
                z = -6;
                this.spiderShotCenter = true;
            }
        } else if (this.modeName === 'MicroShot') {
            x = (Math.random() - 0.5) * 8;
            y = 1 + (Math.random() * 4);
            z = -6;
            scale = 0.4; // Alvo pequeno
        } else if (this.modeName === 'Spheretrack') {
            x = (Math.random() - 0.5) * 8;
            y = 2 + (Math.random() * 2);
            z = -6;
        }
        
        const target = this.targetManager.spawnTarget(x, y, z, scale);
        
        if (this.isTrackingMode) {
            // Velocidade aleatória para os lados
            const speed = (Math.random() > 0.5 ? 1 : -1) * (2.0 + Math.random() * 3.0);
            target.userData.velocity = new THREE.Vector3(speed, 0, 0);
            target.userData.directionTimer = 1.0 + Math.random() * 2.0; // muda de direção a cada 1 a 3 seg
        }
    }

    onTrackingTick(deltaTime, physics) {
        if (!this.isPlaying) return;
        
        this.trackingTimer = (this.trackingTimer || 0) + deltaTime;
        
        // Executa a lógica de pontuação e tiro a cada 0.1s (10x por segundo) para não explodir os números
        if (this.trackingTimer >= 0.1) {
            this.trackingTimer = 0;
            
            const hit = physics.raycast(this.targetManager.getTargetMeshes());
            this.shots++;
            
            if (hit && hit.object.userData.isTarget) {
                this.hits++;
                this.combo++;
                this.score += 20;
                
                // Incrementa dano ao alvo
                hit.object.userData.hp = (hit.object.userData.hp || 0) + 1;
                
                // Pisca a cor pra dar feedback visual de que está tomando dano
                hit.object.material.emissive.setHex(Math.random() > 0.5 ? 0xffffff : 0x00d8ff);
                
                // Se focar no alvo por tempo suficiente (ex: 5 ticks = 0.5 seg), ele estoura
                if (hit.object.userData.hp >= 5) {
                    // Reseta cor pro pool
                    hit.object.material.emissive.setHex(0x00d8ff);
                    
                    this.targetManager.destroyTarget(hit.object);
                    if (this.audioManager) {
                        this.audioManager.playHitSound(this.combo); // Som de acerto principal
                    }
                    this.spawnRandomTarget();
                } else {
                    // Toca som fraquinho enquanto está 'dando dano'
                    if (this.audioManager) {
                        this.audioManager.playUIClick();
                    }
                }
                
            } else {
                this.combo = 0; // Errou, perde o combo
            }
            
            this.uiManager.updateScore(this.score, this.hits, (this.shots - this.hits));
        }
    }

    clearAllTargets() {
        const meshes = this.targetManager.getTargetMeshes();
        // Clona o array para iterar removendo com segurança
        [...meshes].forEach(mesh => this.targetManager.destroyTarget(mesh));
    }

    abort() {
        this.isPlaying = false;
        this.clearAllTargets();
        
        if (this.inputManager) {
            this.inputManager.unlockPointer();
        }
    }

    end() {
        this.isPlaying = false;
        this.clearAllTargets();
        
        // Destrava o mouse
        if (this.inputManager) {
            this.inputManager.unlockPointer();
        }
        
        const accuracy = this.shots > 0 ? ((this.hits / this.shots) * 100).toFixed(1) : 0;
        const avgTtk = this.hits > 0 ? (this.totalTtk / this.hits).toFixed(0) : 0;
        
        console.log("Fim de Jogo!");
        console.log(`Score Final: ${this.score}`);
        console.log(`Precisão: ${accuracy}%`);
        console.log(`TTK Médio: ${avgTtk}ms`);
        
        if (this.uiManager) {
            this.uiManager.showResults(this.score, accuracy, avgTtk);
        }
    }
}
