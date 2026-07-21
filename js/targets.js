import * as THREE from 'three';

export class TargetManager {
    constructor(scene) {
        this.scene = scene;
        this.targets = [];
        this.particles = [];
        
        // Material padrão para os alvos (ciano) com brilho (emissive) para o Bloom
        this.targetMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x00d8ff,
            emissive: 0x00d8ff,
            emissiveIntensity: 0.8,
            roughness: 0.4,
            metalness: 0.1
        });
        
        // Geometria padrão (esfera)
        this.targetGeometry = new THREE.SphereGeometry(0.4, 32, 32);
    }

    spawnTarget(x, y, z, scale = 1.0) {
        const mesh = new THREE.Mesh(this.targetGeometry, this.targetMaterial);
        mesh.position.set(x, y, z);
        mesh.scale.set(scale, scale, scale);
        mesh.castShadow = true;
        
        // Adicionamos flag para identificá-lo no raycaster facilmente
        mesh.userData.isTarget = true;
        mesh.userData.spawnTime = performance.now();
        
        this.scene.add(mesh);
        this.targets.push(mesh);
        return mesh;
    }

    destroyTarget(mesh) {
        // Remove da cena
        this.scene.remove(mesh);
        
        // Spawna partículas de explosão
        this.spawnParticles(mesh.position);
        
        // Remove da lista
        const index = this.targets.indexOf(mesh);
        if (index > -1) {
            this.targets.splice(index, 1);
        }
        
        // (Futuro: aqui podemos spawnar partículas, tocar som de quebra, etc)
        
        if (mesh.userData.spawnTime) {
            return performance.now() - mesh.userData.spawnTime;
        }
        return 0;
    }

    // Retorna a lista de meshes para o raycaster testar colisão
    getTargetMeshes() {
        return this.targets;
    }

    spawnParticles(position) {
        const particleCount = 12;
        const geometry = new THREE.BoxGeometry(0.15, 0.15, 0.15);
        const material = new THREE.MeshStandardMaterial({
            color: 0x00d8ff,
            emissive: 0x00d8ff,
            emissiveIntensity: 2.0, // Brilho intenso na explosão
            roughness: 0.2,
            metalness: 0.8
        });

        for (let i = 0; i < particleCount; i++) {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.copy(position);
            
            // Velocidade aleatória para espalhar
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8,
                (Math.random() - 0.5) * 8
            );
            
            // Adiciona rotação aleatória inicial
            mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            
            this.scene.add(mesh);
            this.particles.push({
                mesh: mesh,
                velocity: velocity,
                life: 0.8 // tempo de vida em segundos
            });
        }
    }

    update(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.life -= deltaTime;
            
            if (p.life <= 0) {
                this.scene.remove(p.mesh);
                // Libera a memória da geometria/material opcionalmente se for único, mas aqui reusamos a classe TargetManager que aloca materiais locais (bom seria reusar)
                this.particles.splice(i, 1);
                continue;
            }
            
            // Move e gira a partícula
            p.mesh.position.addScaledVector(p.velocity, deltaTime);
            p.mesh.rotation.x += deltaTime * 2;
            p.mesh.rotation.y += deltaTime * 2;
            
            // Encolhe com o tempo
            const scale = Math.max(0, p.life / 0.8);
            p.mesh.scale.setScalar(scale);
        }
    }
}
