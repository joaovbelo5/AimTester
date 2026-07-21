import * as THREE from 'three';

export class Player {
    constructor(camera, inputManager, settings) {
        this.camera = camera;
        this.inputManager = inputManager;
        this.settings = settings;
        
        // Configurações de Movimento
        this.speed = 10.0;
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        
        // Configurações de Mira (Sensibilidade)
        this.sensitivity = 0.002; // Um valor baixo que multiplicará os pixels de movimento
        
        // Rotações acumuladas em Euler para evitar o problema de "Gimbal Lock" e ter controle total
        this.yaw = 0; // Esquerda/Direita (Eixo Y)
        this.pitch = 0; // Cima/Baixo (Eixo X)
        
        // Trava o olhar para cima/baixo em 89 graus para não dar cambalhota
        this.maxPitch = Math.PI / 2 - 0.01; 
    }

    update(deltaTime) {
        if (!this.inputManager.isLocked) return; // Só move/mira se estiver focado
        
        this.updateRotation();
        this.updatePosition(deltaTime);
    }

    updateRotation() {
        // Pega os movimentos brutos do mouse registrados no input.js
        const mouseDelta = this.inputManager.getMouseDelta();
        
        // Pega a sensibilidade direto do settings se existir, senao usa o fallback
        const sens = this.settings ? this.settings.get('sensitivity') : this.sensitivity;
        
        // Aplica as rotações
        this.yaw -= mouseDelta.x * sens;
        this.pitch -= mouseDelta.y * sens;

        // Limita a rotação para cima e para baixo
        this.pitch = Math.max(-this.maxPitch, Math.min(this.maxPitch, this.pitch));

        // Aplica as rotações à câmera. 
        // A ordem 'YXZ' é fundamental em jogos FPS para que o eixo X rode sobre o local do Y
        this.camera.quaternion.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ'));
    }

    updatePosition(deltaTime) {
        const keys = this.inputManager.keys;

        // Determina a direção (1 ou -1) baseada nas teclas pressionadas
        const moveForward = (keys['w'] ? 1 : 0) - (keys['s'] ? 1 : 0);
        const moveRight = (keys['d'] ? 1 : 0) - (keys['a'] ? 1 : 0);

        // Zera o vetor de direção
        this.direction.set(0, 0, 0);

        // Avançar ou recuar movimenta a câmera no eixo Z local
        if (moveForward !== 0) {
            const forwardDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
            forwardDir.y = 0; // Previne que o jogador "voe" se olhar para cima
            forwardDir.normalize();
            this.direction.add(forwardDir.multiplyScalar(moveForward));
        }

        // Mover para os lados (strafing) movimenta a câmera no eixo X local
        if (moveRight !== 0) {
            const rightDir = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
            rightDir.y = 0;
            rightDir.normalize();
            this.direction.add(rightDir.multiplyScalar(moveRight));
        }

        // Se estiver andando em diagonal, normaliza para não andar mais rápido
        if (this.direction.lengthSq() > 0) {
            this.direction.normalize();
        }

        // Aplica a velocidade baseada no delta time (garante que rode na mesma velocidade independente do FPS)
        this.camera.position.addScaledVector(this.direction, this.speed * deltaTime);
    }
}
