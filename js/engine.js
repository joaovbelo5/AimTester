import * as THREE from 'three';
import { GameRenderer } from './renderer.js';
import { InputManager } from './input.js';
import { Player } from './player.js';
import { TargetManager } from './targets.js';
import { Physics } from './physics.js';
import { Weapon } from './weapons.js';
import { GameMode } from './gamemode.js';
import { AudioManager } from './audio.js';

import { EffectComposer } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'https://unpkg.com/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js';

export class Engine {
    constructor(settings) {
        this.settings = settings;
        // Inicializa o sistema de renderização
        this.gameRenderer = new GameRenderer('game-container');
        
        // Cena principal onde todos os objetos 3D existem
        this.scene = new THREE.Scene();
        // Fundo escuro acinzentado por enquanto, simulando uma sala vazia
        this.scene.background = new THREE.Color(0x1a1a24);
        
        // FOV via Settings
        const fov = this.settings ? this.settings.get('fov') : 90;

        // Câmera do Jogador (FPS)
        this.camera = new THREE.PerspectiveCamera(
            fov, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 1.7, 5); // 1.7m de altura (altura dos olhos)
        
        // Adiciona a câmera à cena (MUITO IMPORTANTE para que objetos atachados a ela, como a arma, sejam renderizados)
        this.scene.add(this.camera);

        // Configuração de Post-Processing (Bloom)
        this.composer = new EffectComposer(this.gameRenderer.renderer);
        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);

        this.bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 1.5, 0.4, 0.85);
        this.bloomPass.threshold = 0.1;
        this.bloomPass.strength = 1.2;
        this.bloomPass.radius = 0.5;
        this.composer.addPass(this.bloomPass);

        // Escuta mudanças nas configurações
        window.addEventListener('settingsChanged', () => {
            if (this.settings) {
                this.camera.fov = this.settings.get('fov');
                this.camera.updateProjectionMatrix();
            }
        });

        // Relógio para calcular o DeltaTime (tempo entre frames)
        this.clock = new THREE.Clock();

        // Sistemas
        this.targetManager = new TargetManager(this.scene);
        this.physics = new Physics(this.camera);
        this.weapon = new Weapon(this.physics, this.targetManager);
        this.audioManager = new AudioManager(this.camera, this.settings);

        this.isRunning = false;
        this.isShooting = false;
        this.animate = this.animate.bind(this);
        
        // Listener de tiro
        document.addEventListener('mousedown', (e) => {
            if (e.button === 0 && this.inputManager && this.inputManager.isLocked) {
                this.isShooting = true;
                
                if (this.gameMode) {
                    if (this.gameMode.isTrackingMode) {
                        // Força um tick imediato pra não perder o clique se o usuário estiver só clicando invés de segurar
                        this.gameMode.onTrackingTick(0.1, this.physics);
                    } else {
                        const hit = this.weapon.fire();
                        this.gameMode.onShoot(hit);
                    }
                }
            }
        });
        
        document.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.isShooting = false;
            }
        });
        
        // Vincula o loop para manter o 'this' correto
        this.animate = this.animate.bind(this);
        
        // Vincula evento de resize à câmera
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            // O GameRenderer já cuida do this.renderer.setSize no resize
            if (this.composer) {
                this.composer.setSize(window.innerWidth, window.innerHeight);
            }
        });

        this.setupBasicLighting();
        this.createPlaceholderEnvironment();
    }

    setupBasicLighting() {
        // Luz ambiente (ilumina tudo de forma fraca)
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        this.scene.add(ambientLight);

        // Luz direcional simulando um "Sol" ou refletor principal
        const dirLight = new THREE.DirectionalLight(0xffffff, 1);
        dirLight.position.set(10, 20, 10);
        dirLight.castShadow = true;
        this.scene.add(dirLight);
    }

    createPlaceholderEnvironment() {
        // Carrega a textura do grid
        const textureLoader = new THREE.TextureLoader();
        const gridTexture = textureLoader.load('assets/textures/wallgrid.png');
        
        // Faz a textura repetir para não ficar esticada
        gridTexture.wrapS = THREE.RepeatWrapping;
        gridTexture.wrapT = THREE.RepeatWrapping;
        gridTexture.repeat.set(10, 10);
        
        const roomMaterial = new THREE.MeshStandardMaterial({ 
            map: gridTexture,
            color: 0xffffff, // Branco para a textura aparecer na cor original
            roughness: 0.9,
            transparent: true // Se a PNG tiver fundo transparente
        });
        
        // Chão
        const planeGeometry = new THREE.PlaneGeometry(100, 100);
        const plane = new THREE.Mesh(planeGeometry, roomMaterial);
        plane.rotation.x = -Math.PI / 2;
        plane.receiveShadow = true;
        this.scene.add(plane);

        // Parede Frontal (onde os alvos spawnam)
        const wallGeom = new THREE.PlaneGeometry(100, 50);
        const wallTexture = gridTexture.clone();
        wallTexture.repeat.set(10, 5); // Proporção diferente para a parede
        const wallMat = new THREE.MeshStandardMaterial({ 
            map: wallTexture, 
            color: 0xffffff,
            transparent: true 
        });
        
        const frontWall = new THREE.Mesh(wallGeom, wallMat);
        frontWall.position.set(0, 25, -10);
        frontWall.receiveShadow = true;
        this.scene.add(frontWall);
        
        // Luzes mais bonitas
        const pointLight = new THREE.PointLight(0x00d8ff, 1, 20);
        pointLight.position.set(0, 2, -5);
        this.scene.add(pointLight);
    }

    setUI(uiManager) {
        this.uiManager = uiManager;
        this.inputManager = new InputManager(this.uiManager);
        this.player = new Player(this.camera, this.inputManager, this.settings);
        
        // Inicializa o modo de jogo com o audio
        this.gameMode = new GameMode(this.targetManager, this.uiManager, this.inputManager, this.audioManager);
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.clock.start();
            this.animate();
        }
    }

    stop() {
        this.isRunning = false;
        this.clock.stop();
    }

    // O Loop de Jogo Principal
    animate() {
        if (!this.isRunning) return;

        // Agenda o próximo frame o mais rápido possível (depende da taxa de Hz do monitor)
        requestAnimationFrame(this.animate);
        
        const deltaTime = this.clock.getDelta();

        // Atualiza a lógica do jogador se ele existir
        if (this.player) {
            this.player.update(deltaTime);
        }

        if (this.weapon) {
            this.weapon.update(deltaTime);
        }

        if (this.gameMode) {
            this.gameMode.update(deltaTime);
            
            // Lógica contínua para modo de Tracking
            if (this.gameMode.isTrackingMode && this.isShooting) {
                this.gameMode.onTrackingTick(deltaTime, this.physics);
            }
        }

        if (this.targetManager) {
            this.targetManager.update(deltaTime);
        }

        // Renderiza a cena atual com a câmera do jogador usando o composer (Bloom)
        if (this.composer) {
            this.composer.render();
        } else {
            this.gameRenderer.render(this.scene, this.camera);
        }
    }
}
