import * as THREE from 'three';

export class GameRenderer {
    constructor(containerId) {
        // Busca o container no HTML
        this.container = document.getElementById(containerId);
        
        // Instancia o Renderizador WebGL do Three.js
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, // Suaviza as bordas (AA)
            powerPreference: "high-performance" // Tenta usar a GPU dedicada
        });
        
        // Configurações do renderizador
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        // Sistema de cores moderno
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        
        // Sistema de sombras suave
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Adiciona o Canvas ao HTML
        this.container.appendChild(this.renderer.domElement);
        
        // Vincula o redimensionamento da janela
        this.onWindowResize = this.onWindowResize.bind(this);
        window.addEventListener('resize', this.onWindowResize, false);
    }

    onWindowResize() {
        // Este método será chamado pela Engine, mas a atualização do tamanho do canvas acontece aqui
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    render(scene, camera) {
        // Limpa o frame anterior e desenha o novo
        this.renderer.render(scene, camera);
    }
}
