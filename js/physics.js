import * as THREE from 'three';

export class Physics {
    constructor(camera) {
        this.camera = camera;
        this.raycaster = new THREE.Raycaster();
        
        // O centro da tela sempre será (0, 0) no sistema de coordenadas normalizadas
        this.centerPointer = new THREE.Vector2(0, 0); 
    }

    // Retorna o objeto atingido (se houver) a partir de uma lista de objetos testáveis
    raycast(objectsToTest) {
        // Atualiza a origem e direção do raycaster para o centro exato da câmera
        this.raycaster.setFromCamera(this.centerPointer, this.camera);
        
        // Verifica colisões
        const intersects = this.raycaster.intersectObjects(objectsToTest, false);
        
        if (intersects.length > 0) {
            return intersects[0]; // Retorna o primeiro objeto atingido (mais próximo)
        }
        
        return null; // Nada atingido
    }
}
