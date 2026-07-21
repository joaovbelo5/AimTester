import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/GLTFLoader.js';

export class Weapon {
    constructor(physics, targetManager) {
        this.physics = physics;
        this.targetManager = targetManager;
        
        this.fireRate = 0.15; // Aumentado um pouquinho para dar tempo do recuo
        this.timeSinceLastFire = 0;
        this.canFire = true;
        
        this.weaponMesh = null;
        this.recoilOffset = 0;

        this.loadModel();
    }

    loadModel() {
        const loader = new GLTFLoader();
        loader.load('assets/models/pistol.glb', (gltf) => {
            this.weaponMesh = gltf.scene;
            
            // Ajusta escala e posição para ficar no canto inferior direito da tela
            this.weaponMesh.scale.set(0.1, 0.1, 0.1); 
            this.weaponMesh.position.set(0.3, -0.2, -0.5); 
            
            // Rotaciona para apontar para frente (para dentro da tela)
            this.weaponMesh.rotation.y = Math.PI / 2; 
            
            // Adiciona como filho da câmera, para acompanhar o olhar
            this.physics.camera.add(this.weaponMesh);
        }, undefined, (error) => {
            console.error("Erro ao carregar pistola:", error);
        });
    }

    update(deltaTime) {
        if (!this.canFire) {
            this.timeSinceLastFire += deltaTime;
            if (this.timeSinceLastFire >= this.fireRate) {
                this.canFire = true;
                this.timeSinceLastFire = 0;
            }
        }

        // Animação de Recuo
        if (this.weaponMesh) {
            // Volta suavemente para a posição original (Z = -0.5)
            this.weaponMesh.position.z = THREE.MathUtils.lerp(this.weaponMesh.position.z, -0.5, deltaTime * 10);
            this.weaponMesh.rotation.x = THREE.MathUtils.lerp(this.weaponMesh.rotation.x, 0, deltaTime * 10);
        }
    }

    fire() {
        if (!this.canFire) return false;
        
        this.canFire = false;
        
        // Aplica o recuo instantâneo visual
        if (this.weaponMesh) {
            this.weaponMesh.position.z += 0.1; // Vai para trás
            this.weaponMesh.rotation.x += 0.2; // Levanta o cano
        }
        
        // Realiza o tiro invisível a partir da câmera
        const hit = this.physics.raycast(this.targetManager.getTargetMeshes());
        
        if (hit && hit.object.userData.isTarget) {
            // Acertou um alvo!
            const ttk = this.targetManager.destroyTarget(hit.object);
            return { hit: true, ttk: ttk };
        }
        
        return { hit: false };
    }
}
